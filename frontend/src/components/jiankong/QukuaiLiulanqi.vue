<template>
  <el-card shadow="never" class="sy-kapian sy-kapian-man qukuailiulanqi">
    <template #header>
      <div class="sy-mokuaitoubu qukuai-toubu">
        <div>
          <div class="sy-mokuaibiaoti">区块链账本浏览器</div>
          <div class="fubiaowenben">
            账本来源：{{ laiyuanMingcheng || '健康节点' }} · 共 {{ qukuaiLiebiao.length }} 个区块
          </div>
        </div>
        <div class="toubu-gongju">
          <el-tag :type="lianYouxiao ? 'success' : 'danger'" effect="light" round>
            {{ lianYouxiao ? '整链校验通过' : '整链校验异常' }}
          </el-tag>
          <el-input
            v-model="guanjianci"
            class="sousuo-shuru"
            placeholder="搜索块高 / 哈希 / 溯源码 / 商品"
            clearable
            :prefix-icon="Search"
          />
        </div>
      </div>
    </template>

    <div class="tongji-hang">
      <div class="tongji-xiang">
        <span class="tongji-biaoqian">当前最高块高</span>
        <span class="tongji-shuzi sy-shuzidenkuan">#{{ zuigaoKuaigao }}</span>
      </div>
      <div class="tongji-xiang">
        <span class="tongji-biaoqian">业务流转区块</span>
        <span class="tongji-shuzi sy-shuzidenkuan">{{ yewuQukuaiShu }}</span>
      </div>
      <div class="tongji-xiang">
        <span class="tongji-biaoqian">单证存证记录</span>
        <span class="tongji-shuzi sy-shuzidenkuan">{{ danzhengShu }}</span>
      </div>
      <div class="tongji-xiang">
        <span class="tongji-biaoqian">最新出块时间</span>
        <span class="tongji-shijian sy-shuzidenkuan">{{ zuixinChukuaiShijian }}</span>
      </div>
    </div>

    <el-alert
      v-if="!lianYouxiao && !jiazaiZhong"
      title="当前读取到的区块链账本未通过完整性校验，请前往上方节点卡片触发同步恢复。"
      type="warning"
      show-icon
      :closable="false"
      class="jianju-xia"
    />

    <el-table
      v-loading="jiazaiZhong"
      :data="guolvHouQukuai"
      :row-key="(row) => row.index"
      class="kuaibiao sy-biaoge-man"
      stripe
    >
      <el-table-column type="expand" width="44">
        <template #default="{ row }">
          <div class="zhankai-quyu">
            <div class="zhankai-wangge">
              <div class="zhankai-xiang zhankai-kuan">
                <span class="zhankai-biaoqian">当前区块哈希</span>
                <span class="sy-dengkuan zhankai-zhi">{{ row.hash }}</span>
              </div>
              <div class="zhankai-xiang zhankai-kuan">
                <span class="zhankai-biaoqian">前一块哈希</span>
                <span class="sy-dengkuan zhankai-zhi">{{ row.previousHash }}</span>
              </div>
              <div class="zhankai-xiang">
                <span class="zhankai-biaoqian">工作量证明随机数 Nonce</span>
                <span class="sy-dengkuan zhankai-zhi">{{ row.nonce }}</span>
              </div>
              <div class="zhankai-xiang">
                <span class="zhankai-biaoqian">出块时间戳</span>
                <span class="sy-dengkuan zhankai-zhi">
                  {{ row.timestamp }}（{{ syGeshihuaShijian(row.timestamp) }}）
                </span>
              </div>
              <div class="zhankai-xiang">
                <span class="zhankai-biaoqian">数字签名</span>
                <span class="zhankai-zhi">
                  <el-tag v-if="row.data && typeof row.data === 'object' && row.data.qianming" type="success" size="small">
                    已附带 Ed25519 角色签名
                  </el-tag>
                  <el-tag v-else type="info" size="small">无签名 / 系统区块</el-tag>
                </span>
              </div>
              <div class="zhankai-xiang">
                <span class="zhankai-biaoqian">数据摘要</span>
                <span class="zhankai-zhi">
                  {{ row.data && typeof row.data === 'object' ? `${row.data.huanjieMingcheng || '-'} · ${row.data.didian || '-'}` : '创世区块 / 基础区块' }}
                </span>
              </div>
            </div>

            <div class="yuanshi-quyu">
              <span class="zhankai-biaoqian">区块完整业务数据（JSON）</span>
              <pre class="yuanshi-json sy-dengkuan">{{ geshihuaYuanshiShuju(row.data) }}</pre>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="块高" width="100">
        <template #default="{ row }">
          <div class="kuaigao-danwei">
            <span class="kuaigao-shuzi sy-shuzidenkuan">#{{ row.index }}</span>
            <el-tag v-if="row.index === 0" size="small" type="info" effect="plain">创世</el-tag>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="出块时间" width="168">
        <template #default="{ row }">
          <span class="shijian-wenben sy-shuzidenkuan">{{ syGeshihuaShijian(row.timestamp) }}</span>
        </template>
      </el-table-column>

      <el-table-column label="业务数据摘要" min-width="250">
        <template #default="{ row }">
          <div class="zhaiyao-kuai">
            <template v-if="row.data && typeof row.data === 'object'">
              <div class="zhaiyao-zhuti">
                <span class="zhaiyao-mingcheng">{{ row.data.shangpinMingcheng || '溯源流转事件' }}</span>
                <el-tag size="small" :type="huoquHuanjieLeixing(row.data.huanjie)" effect="light">
                  {{ row.data.huanjieMingcheng || huanjieMingchengZidian[row.data.huanjie] || row.data.huanjie || '未知环节' }}
                </el-tag>
              </div>
              <div class="zhaiyao-fuwu">
                <span class="sy-dengkuan">{{ row.data.suyuanMa || '-' }}</span>
                <span v-if="row.data.didian"> · {{ row.data.didian }}</span>
              </div>
            </template>
            <template v-else>
              <div class="zhaiyao-zhuti">
                <span class="zhaiyao-mingcheng">{{ row.index === 0 ? '创世区块' : '基础数据区块' }}</span>
              </div>
              <div class="zhaiyao-fuwu">{{ row.data }}</div>
            </template>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="操作主体" width="130">
        <template #default="{ row }">
          <template v-if="row.data && typeof row.data === 'object' && row.data.caozuoJuese">
            <el-tag size="small" effect="plain">{{ huoquJueseMingcheng(row.data.caozuoJuese) }}</el-tag>
          </template>
          <span v-else class="hui-wenben">系统</span>
        </template>
      </el-table-column>

      <el-table-column label="区块哈希" width="190">
        <template #default="{ row }">
          <span class="sy-dengkuan haxi-wenben" :title="row.hash">{{ syDuanHaxi(row.hash, 10, 8) }}</span>
        </template>
      </el-table-column>

      <template #empty>
        <el-empty description="暂无符合条件的区块数据" :image-size="90" />
      </template>
    </el-table>
  </el-card>
</template>

<script setup>
import { computed, ref } from 'vue';
import { Search } from '@element-plus/icons-vue';
import { syDuanHaxi, syGeshihuaShijian } from '../../gongju/syGeshihua.js';
import { huanjieMingchengZidian, syHuoquJuesePeizhi } from '../../gongju/jueseZidian.js';

const props = defineProps({
  qukuaiLiebiao: {
    type: Array,
    default: () => [],
  },
  laiyuanMingcheng: {
    type: String,
    default: '',
  },
  lianYouxiao: {
    type: Boolean,
    default: true,
  },
  jiazaiZhong: {
    type: Boolean,
    default: false,
  },
});

const guanjianci = ref('');

const huanjieLeixingBiao = {
  chuchang_beian: 'primary',
  haiwai_fahuo: 'primary',
  haiyun_yunshu: 'warning',
  baoshui_ruku: 'warning',
  wenkong_xunjian: 'info',
  baoguan_heyan: 'danger',
  haiguan_fangxing: 'success',
};

function huoquHuanjieLeixing(huanjie) {
  return huanjieLeixingBiao[huanjie] || 'info';
}

function huoquJueseMingcheng(juese) {
  const peizhi = syHuoquJuesePeizhi(juese);
  return peizhi?.mingcheng || juese || '系统';
}

function geshihuaYuanshiShuju(shuju) {
  if (typeof shuju === 'string') {
    return shuju;
  }
  try {
    return JSON.stringify(shuju, null, 2);
  } catch (err) {
    return String(shuju);
  }
}

// 按区块高度倒序展示，并将关键词过滤应用于区块、交易与签名信息
const guolvHouQukuai = computed(() => {
  const guanjian = guanjianci.value.trim().toLowerCase();
  const paixuHou = [...props.qukuaiLiebiao].sort((a, b) => b.index - a.index);
  if (!guanjian) {
    return paixuHou;
  }
  return paixuHou.filter((qukuai) => {
    const shuju = qukuai.data && typeof qukuai.data === 'object' ? qukuai.data : {};
    const wenben = [
      qukuai.index,
      qukuai.hash,
      qukuai.previousHash,
      typeof qukuai.data === 'string' ? qukuai.data : '',
      shuju.suyuanMa,
      shuju.shangpinMingcheng,
      shuju.shangpinBianma,
      shuju.huanjieMingcheng,
      shuju.didian,
      shuju.caozuoJuese,
      shuju.danzhengMingcheng,
      shuju.danzhengHash,
      shuju.beizhu,
    ]
      .filter((xiang) => xiang !== undefined && xiang !== null)
      .join(' ')
      .toLowerCase();
    return wenben.includes(guanjian);
  });
});

const zuigaoKuaigao = computed(() => {
  if (props.qukuaiLiebiao.length === 0) {
    return '-';
  }
  return Math.max(...props.qukuaiLiebiao.map((xiang) => Number(xiang.index) || 0));
});

const yewuQukuaiShu = computed(() => {
  return props.qukuaiLiebiao.filter((xiang) => xiang.data && typeof xiang.data === 'object' && xiang.data.suyuanMa).length;
});

const danzhengShu = computed(() => {
  return props.qukuaiLiebiao.filter((xiang) => xiang.data && typeof xiang.data === 'object' && xiang.data.danzhengHash).length;
});

const zuixinChukuaiShijian = computed(() => {
  if (props.qukuaiLiebiao.length === 0) {
    return '-';
  }
  const zuixin = Math.max(...props.qukuaiLiebiao.map((xiang) => Number(xiang.timestamp) || 0));
  return syGeshihuaShijian(zuixin);
});
</script>

<style scoped>
.qukuai-toubu {
  gap: 14px;
}

.fubiaowenben {
  margin-top: 4px;
  font-size: 12px;
  color: var(--sy-cizi);
}

.toubu-gongju {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.sousuo-shuru {
  width: 260px;
}

.tongji-hang {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

.tongji-xiang {
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(60, 60, 67, 0.06);
  background-color: rgba(242, 244, 248, 0.72);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tongji-biaoqian {
  font-size: 12px;
  color: var(--sy-cizi);
}

.tongji-shuzi {
  font-size: 20px;
  font-weight: 700;
  color: #007aff;
  line-height: 1.2;
}

.tongji-shijian {
  font-size: 13px;
  font-weight: 600;
  color: var(--sy-zhuzi);
  line-height: 1.5;
}

.jianju-xia {
  margin-bottom: 12px;
}

.kuaibiao {
  width: 100%;
}

.kuaigao-danwei {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.kuaigao-shuzi {
  font-size: 14px;
  font-weight: 700;
  color: #007aff;
}

.shijian-wenben {
  font-size: 12.5px;
  color: var(--sy-cizi);
}

.zhaiyao-kuai {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.zhaiyao-zhuti {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.zhaiyao-mingcheng {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--sy-zhuzi);
}

.zhaiyao-fuwu {
  font-size: 12px;
  color: var(--sy-cizi);
  line-height: 1.5;
  word-break: break-all;
}

.haxi-wenben {
  font-size: 12px;
  color: var(--sy-cizi);
}

.hui-wenben {
  font-size: 12px;
  color: var(--sy-cizi);
}

.zhankai-quyu {
  padding: 6px 10px 10px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.zhankai-wangge {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 24px;
}

.zhankai-xiang {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.zhankai-kuan {
  grid-column: 1 / -1;
}

.zhankai-biaoqian {
  font-size: 12px;
  color: var(--sy-cizi);
}

.zhankai-zhi {
  font-size: 12.5px;
  color: var(--sy-zhuzi);
  line-height: 1.5;
  word-break: break-all;
}

.yuanshi-quyu {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.yuanshi-json {
  margin: 0;
  padding: 12px 14px;
  border-radius: 10px;
  background-color: rgba(29, 43, 58, 0.94);
  color: #d8ecff;
  font-size: 12px;
  line-height: 1.6;
  overflow-x: auto;
  max-height: 280px;
  white-space: pre-wrap;
  word-break: break-all;
}

@media (max-width: 900px) {
  .tongji-hang {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .zhankai-wangge {
    grid-template-columns: 1fr;
  }
}
</style>