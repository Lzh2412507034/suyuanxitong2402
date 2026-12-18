/**
 * 后端与区块链联调冒烟测试脚本
 *
 * 使用方式：
 *   npm run ceshi            仅做只读巡检（健康检查 + 3 节点状态 + 账本读取）
 *   npm run ceshi -- --full  额外执行：商品建档 -> 单证存证 -> 三环节流转上链 -> 时间轴查询 -> 单证验真
 *
 * 运行前请先启动 3 个区块链节点与业务后端（npm run start）。
 */
const jichuDizhi = `http://127.0.0.1:${process.env.PORT || 4000}/api`;

async function qingqiu(lujing, peizhi = {}) {
    const fangfa = peizhi.method || 'GET';
    const fetchPeizhi = {
        method: fangfa,
        headers: {
            'Content-Type': 'application/json',
            ...(peizhi.headers || {})
        },
        signal: AbortSignal.timeout(8000)
    };
    if (peizhi.body !== undefined) {
        fetchPeizhi.body = JSON.stringify(peizhi.body);
    }

    const xiangying = await fetch(`${jichuDizhi}${lujing}`, fetchPeizhi);
    const wenben = await xiangying.text();
    let shuju = null;
    try {
        shuju = wenben ? JSON.parse(wenben) : null;
    } catch (err) {
        shuju = { cuowu: wenben };
    }
    if (!xiangying.ok) {
        throw new Error(`${fangfa} ${lujing} 失败（${xiangying.status}）: ${shuju?.cuowu || shuju?.error || wenben}`);
    }
    return shuju;
}

function tongjiJieguo(my = 0, success = 0, fail = 0) {
    return { my, success, fail };
}

async function zhixingWanzhengLiucheng() {
    console.log('\n========== 开始执行完整业务闭环测试 ==========');

    // 1. 商品批次建档
    const shangpin = await qingqiu('/shangpin', {
        method: 'POST',
        body: {
            shangpinBianma: `SP-TEST-${Date.now().toString().slice(-6)}`,
            shangpinMingcheng: '测试用澳洲进口成人奶粉',
            yuanchandi: '澳大利亚',
            guige: '900g/罐',
            piciHao: `BATCH-TEST-${Date.now()}`
        }
    });
    const suyuanMa = shangpin.shuju.suyuanMa;
    console.log('[1/5] 商品建档成功，溯源码:', suyuanMa);

    // 2. 电子单证存证（内存构造一个文本文件上传）
    const biaodan = new FormData();
    const wenjianNeirong = `自贸港跨境商品电子单证测试文件 ${suyuanMa}`;
    biaodan.append(
        'wenjian',
        new Blob([wenjianNeirong], { type: 'text/plain' }),
        '测试单证.txt'
    );
    const shangchuanXiangying = await fetch(`${jichuDizhi}/danzheng/shangchuan`, {
        method: 'POST',
        body: biaodan,
        signal: AbortSignal.timeout(8000)
    });
    const danzhengJieguo = await shangchuanXiangying.json();
    if (!shangchuanXiangying.ok) {
        throw new Error(`单证上传失败: ${danzhengJieguo.cuowu || shangchuanXiangying.status}`);
    }
    console.log('[2/5] 单证存证成功，SHA-256:', danzhengJieguo.shuju.danzhengHash);

    // 3. 三个角色依次签名并上链
    const shijianLiebiao = [
        {
            caozuoJuese: 'gongyingshang',
            huanjie: 'chuchang_beian',
            didian: '澳大利亚墨尔本工厂',
            beizhu: '测试出厂备案'
        },
        {
            caozuoJuese: 'wuliu',
            huanjie: 'baoshui_ruku',
            didian: '海口自贸港保税仓',
            beizhu: '测试保税入库',
            danzhengMingcheng: danzhengJieguo.shuju.danzhengMingcheng,
            danzhengHash: danzhengJieguo.shuju.danzhengHash
        },
        {
            caozuoJuese: 'haiguan',
            huanjie: 'haiguan_fangxing',
            didian: '海口综合保税区查验场',
            beizhu: '测试海关放行'
        }
    ];

    for (let i = 0; i < shijianLiebiao.length; i++) {
        const jieguo = await qingqiu('/suyuan/shijian', {
            method: 'POST',
            body: { suyuanMa, ...shijianLiebiao[i] }
        });
        console.log(`[3/5] 第 ${i + 1} 条流转事件上链成功，区块 #${jieguo.qukuai.index}`);
    }

    // 4. 查询聚合溯源时间轴
    const shijianzhou = await qingqiu(`/suyuan/${encodeURIComponent(suyuanMa)}`);
    if (shijianzhou.shijianzhou.length !== 3) {
        throw new Error(`时间轴记录数量异常，期望 3 条，实际 ${shijianzhou.shijianzhou.length} 条`);
    }
    const qianmingDouYouxiao = shijianzhou.shijianzhou.every((xiang) => xiang.qianmingYouxiao === true);
    if (!qianmingDouYouxiao) {
        throw new Error('存在数字签名验真未通过的时间轴记录');
    }
    console.log('[4/5] 溯源时间轴查询成功，共 3 条记录，Ed25519 签名全部验真通过');

    // 5. 上传原件比对链上指纹验真
    const heyanBiaodan = new FormData();
    heyanBiaodan.append('suyuanMa', suyuanMa);
    heyanBiaodan.append('wenjian', new Blob([wenjianNeirong], { type: 'text/plain' }), '测试单证.txt');
    const heyanXiangying = await fetch(`${jichuDizhi}/danzheng/heyan`, {
        method: 'POST',
        body: heyanBiaodan,
        signal: AbortSignal.timeout(8000)
    });
    const heyanJieguo = await heyanXiangying.json();
    if (!heyanJieguo.heyanTongguo) {
        throw new Error(`单证验真失败: ${heyanJieguo.xiaoxi}`);
    }
    console.log('[5/5] 单证防伪验真通过:', heyanJieguo.xiaoxi);

    console.log('\n全部业务闭环测试通过，测试溯源码:', suyuanMa);
}

async function zhixing() {
    console.log('========== 自贸港溯源系统后端巡检 ==========');
    console.log('后端接口基址:', jichuDizhi);

    const jiankang = await qingqiu('/jiankang');
    console.log('[1/3] 健康检查:', jiankang.zhuangtai, '-', jiankang.fuwu);

    const zhuangtai = await qingqiu('/jiedian/zhuangtai');
    const zaixianShu = zhuangtai.jiedianLiebiao.filter((xiang) => xiang.zaixian).length;
    console.log(`[2/3] 节点巡检: 在线 ${zaixianShu}/3，全网一致: ${zhuangtai.quanwangYizhi}`);
    for (const jiedian of zhuangtai.jiedianLiebiao) {
        console.log(
            `      - ${jiedian.mingcheng}(${jiedian.juese}): ${jiedian.zaixian ? '在线' : '离线'}` +
            `${jiedian.zaixian ? `，块高 ${jiedian.blockCount}，邻居 ${jiedian.peerCount}，校验 ${jiedian.valid ? '通过' : '异常'}` : ''}`
        );
    }
    if (zaixianShu !== 3) {
        throw new Error(`期望 3 个区块链节点全部在线，实际在线 ${zaixianShu} 个`);
    }

    const qukuai = await qingqiu('/jiedian/qukuai');
    console.log(`[3/3] 账本读取: 来源 ${qukuai.laiyuanMingcheng}，共 ${qukuai.qukuaiLiebiao.length} 个区块，校验 ${qukuai.lianYouxiao ? '通过' : '异常'}`);

    if (!process.argv.includes('--full')) {
        console.log('\n只读巡检通过。如需完整业务闭环测试，请执行: npm run ceshi -- --full');
        return;
    }

    await zhixingWanzhengLiucheng();
}

zhixing().catch((err) => {
    console.error('\n巡检失败:', err.message);
    process.exitCode = 1;
});