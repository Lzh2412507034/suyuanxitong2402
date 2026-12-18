<template>
  <div class="suyuanchaxun sy-yemian">
    <div class="sy-yemiantoubu">
      <div>
        <h2 class="sy-yemianbiaoti">扫码溯源与验真</h2>
        <p class="sy-fubiaoti">
          输入溯源码查看商品全链跨境流转时间轴、角色数字签名与电子单证指纹，并支持原件防伪验真。
        </p>
      </div>
      <el-tag type="success" effect="plain" round>全链数据可追溯 · 篡改可定位</el-tag>
    </div>

    <el-card shadow="never" class="sy-kapian chaxun-toubu">
      <div class="chaxun-qu">
        <div class="chaxun-shuru-hang">
          <el-input
            v-model="chaxunMa"
            size="large"
            class="chaxun-shuru"
            placeholder="输入或扫描商品溯源码，如 FTP-2026-0001"
            clearable
            :prefix-icon="Search"
            @keyup.enter="chuliChaxun"
          />
          <el-button type="primary" size="large" :icon="Search" :loading="chaxunZhong" @click="chuliChaxun">
            查询溯源时间轴
          </el-button>
        </div>
        <div v-if="kuaisuShangpinLiebiao.length > 0" class="kuaisu-hang">
          <span class="kuaisu-biaoqian">快速查询：</span>
          <el-tag
            v-for="shangpin in kuaisuShangpinLiebiao"
            :key="shangpin.suyuanMa"
            class="kuaisu-tag sy-cursor"
            effect="plain"
            round
            @click="dianjiKuaisu(shangpin.suyuanMa)"
          >
            {{ shangpin.suyuanMa }} · {{ shangpin.shangpinMingcheng }}
          </el-tag>
        </div>
      </div>
    </el-card>

    <el-alert
      v-if="chaxunCuowu"
      :title="chaxunCuowu"
      type="error"
      show-icon
      :closable="false"
      class="sy-jianju-xia"
    />

    <div v-if="!jieguo && !chaxunZhong && !chaxunCuowu" class="kong-zhuangtai sy-kapian">
      <div class="kong-tubiao"><el-icon :size="40"><Search /></el-icon></div>
      <div class="kong-biaoti">输入溯源码开始查询</div>
      <div class="kong-shuoming">
        查询后将展示商品批次档案、跨境流转时间轴、Ed25519 签名验真结果与单证存证指纹。
      </div>
      <el-button v-if="kuaisuShangpinLiebiao.length > 0" type="primary" plain @click="dianjiKuaisu(kuaisuShangpinLiebiao[0].suyuanMa)">
        查询最近批次 {{ kuaisuShangpinLiebiao[0].suyuanMa }}
      </el-button>
    </div>

    <div v-if="chaxunZhong && !jieguo" v-loading="true" class="jiazai-zhanwei sy-kapian"></div>

    <template v-if="jieguo">
      <el-card shadow="never" class="sy-kapian chanpin-gaikuang" v-loading="chaxunZhong">
        <div class="gaikuang-hang">
          <div class="chanpin-zhuti">
            <div class="chanpin-biaoti-hang">
              <h3 class="chanpin-ming">
                {{ jieguo.shangpinXinxi?.shangpinMingcheng || '跨境溯源商品' }}
              </h3>
              <el-tag type="success" effect="light" round>{{ jieguo.suyuanMa }}</el-tag>
              <el-tag
                :type="jieguo.lianZhuangtai?.lianYouxiao ? 'success' : 'danger'"
                effect="plain"
                round
              >
                {{ jieguo.lianZhuangtai?.lianYouxiao ? '链上校验通过' : '链上校验异常' }}
              </el-tag>
            </div>
            <div class="chanpin-xinxi-ge">
              <div class="chanpin-xiang">
                <span class="xiang-biaoqian">商品编码</span>
                <span class="xiang-zhi sy-dengkuan">{{ jieguo.shangpinXinxi?.shangpinBianma || '-' }}</span>
              </div>
              <div class="chanpin-xiang">
                <span class="xiang-biaoqian">原产地</span>
                <span class="xiang-zhi">{{ jieguo.shangpinXinxi?.yuanchandi || '-' }}</span>
              </div>
              <div class="chanpin-xiang">
                <span class="xiang-biaoqian">规格</span>
                <span class="xiang-zhi">{{ jieguo.shangpinXinxi?.guige || '-' }}</span>
              </div>
              <div class="chanpin-xiang">
                <span class="xiang-biaoqian">批次号</span>
                <span class="xiang-zhi sy-dengkuan">{{ jieguo.shangpinXinxi?.piciHao || '-' }}</span>
              </div>
              <div class="chanpin-xiang">
                <span class="xiang-biaoqian">账本来源</span>
                <span class="xiang-zhi">{{ jieguo.lianZhuangtai?.laiyuanMingcheng || '-' }}</span>
              </div>
              <div class="chanpin-xiang">
                <span class="xiang-biaoqian">当前链高度</span>
                <span class="xiang-zhi sy-shuzidenkuan">#{{ jieguo.lianZhuangtai?.zongQukuaiShu ? jieguo.lianZhuangtai.zongQukuaiShu - 1 : '-' }}</span>
              </div>
            </div>
          </div>

          <div class="tongji-ge">
            <div class="tongji-ka">
              <span class="tongji-shu sy-shuzidenkuan">{{ jieguo.tongji?.zongJiluShu ?? 0 }}</span>
              <span class="tongji-biaoqian">流转记录</span>
            </div>
            <div class="tongji-ka">
              <span class="tongji-shu sy-shuzidenkuan">{{ jieguo.tongji?.danzhengShu ?? 0 }}</span>
              <span class="tongji-biaoqian">单证存证</span>
            </div>
            <div class="tongji-ka">
              <span class="tongji-shu sy-shuzidenkuan tongji-lu">{{ jieguo.tongji?.yiQianmingShu ?? 0 }}</span>
              <span class="tongji-biaoqian">有效签名</span>
            </div>
          </div>
        </div>
      </el-card>

      <el-card shadow="never" class="sy-kapian shijianzhou-kapian">
        <template #header>
          <div class="sy-mokuaitoubu">
            <div>
              <div class="sy-mokuaibiaoti">跨境流转时间轴</div>
              <div class="kapian-fubiao">
                已聚合该溯源码对应的全部上链事件，并按时间顺序逐条验证角色数字签名
              </div>
            </div>
            <div class="toubu-jindu">
              <el-tag type="success" effect="plain" round>链上事件 {{ jieguo.tongji?.zongJiluShu ?? 0 }} 条</el-tag>
              <el-button size="small" :icon="EditPen" @click="quLuru">登记新流转</el-button>
            </div>
          </div>
        </template>

        <el-empty
          v-if="(jieguo.shijianzhou || []).length === 0"
          description="该商品已完成链下建档，暂无链上流转记录"
          :image-size="84"
        >
          <el-button type="primary" @click="quLuru">前往登记流转事件</el-button>
        </el-empty>

        <el-timeline v-else class="shijianzhou">
          <el-timeline-item
            v-for="shijian in jieguo.shijianzhou"
            :key="`${shijian.shijianBianhao}-${shijian.qukuaiSuoyin}`"
            :timestamp="syGeshihuaShijian(shijian.shijianchuo)"
            placement="top"
            :type="shijianzhouLeixing(shijian)"
            :hollow="false"
          >
            <div class="shijian-ka">
              <div class="shijian-toubu">
                <div class="shijian-huanjie">
                  <el-tag :type="huoquHuanjieLeixing(shijian.huanjie)" effect="light">
                    {{ huoquHuanjieLabel(shijian) }}
                  </el-tag>
                  <span class="shijian-didian">
                    <el-icon><Location /></el-icon>
                    {{ shijian.didian || '-' }}
                  </span>
                </div>
                <el-tag :type="huoquQianmingZhuangtai(shijian).type" effect="plain" size="small">
                  {{ huoquQianmingZhuangtai(shijian).wenben }}
                </el-tag>
              </div>

              <div class="shijian-xinxi-ge">
                <div class="shijian-xinxi">
                  <span class="xinxi-biaoqian">操作主体</span>
                  <span>{{ shijian.jueseMingcheng || huoquJueseMingcheng(shijian.caozuoJuese) }}</span>
                </div>
                <div class="shijian-xinxi">
                  <span class="xinxi-biaoqian">区块高度</span>
                  <span class="sy-shuzidenkuan kuaigao-lan">#{{ shijian.qukuaiSuoyin }}</span>
                </div>
                <div class="shijian-xinxi">
                  <span class="xinxi-biaoqian">事件编号</span>
                  <span class="sy-dengkuan">{{ shijian.shijianBianhao }}</span>
                </div>
                <div class="shijian-xinxi">
                  <span class="xinxi-biaoqian">数据摘要</span>
                  <span class="sy-dengkuan" :title="shijian.qukuaiHash">{{ syDuanHaxi(shijian.qukuaiHash, 14, 10) }}</span>
                </div>
              </div>

              <div v-if="shijian.beizhu" class="beizhu-hang">
                <span class="xinxi-biaoqian">备注说明</span>
                <span>{{ shijian.beizhu }}</span>
              </div>

              <div v-if="shijian.danzhengHash || shijian.danzhengMingcheng" class="danzheng-tiaomu">
                <el-icon class="danzheng-tubiao"><Document /></el-icon>
                <div class="danzheng-wenben">
                  <div class="danzheng-mingcheng">
                    {{ shijian.danzhengMingcheng || '电子单证' }}
                    <span class="danzheng-hash sy-dengkuan" :title="shijian.danzhengHash">
                      SHA-256：{{ syDuanHaxi(shijian.danzhengHash, 16, 12) }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="shijian-dibu">
                <span class="dibu-haxi" :title="`当前区块哈希：${shijian.qukuaiHash}`">
                  区块哈希 <b class="sy-dengkuan">{{ syDuanHaxi(shijian.qukuaiHash, 18, 12) }}</b>
                </span>
                <span class="dibu-haxi" :title="`前一块哈希：${shijian.qianYikuaiHash}`">
                  前块哈希 <b class="sy-dengkuan">{{ syDuanHaxi(shijian.qianYikuaiHash, 18, 12) }}</b>
                </span>
                <span class="dibu-qianming" :title="shijian.qianmingShuoming || ''">
                  {{ shijian.qianmingShuoming || '无签名说明' }}
                </span>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </template>

    <el-card shadow="never" class="sy-kapian yanzheng-kapian">
      <template #header>
        <div class="sy-mokuaitoubu">
          <div>
            <div class="sy-mokuaibiaoti">电子单证防伪验真</div>
            <div class="kapian-fubiao">
              上传待检单证原件，系统重算 SHA-256 指纹并与区块链上的存证记录比对
            </div>
          </div>
          <el-tag type="info" effect="plain" round>链上指纹比对</el-tag>
        </div>
      </template>

      <div class="yanzheng-gongju">
        <el-input
          v-model="yanzhengSuyuanMa"
          class="yanzheng-shuru"
          placeholder="可选：限定溯源码，留空则全链检索"
          clearable
        />
        <input ref="wenjianShuru" type="file" class="yincang-shuru" @change="chuliYanzhengWenjianXuanze" />
        <el-button :icon="Document" @click="xuanzeYanzhengWenjian">选择单证原件</el-button>
        <span class="xuanzhong-wenjian" :title="yanzhengWenjian?.name || ''">
          {{ yanzhengWenjian ? `${yanzhengWenjian.name}（${syGeshihuaWenjianDaxiao(yanzhengWenjian.size)}）` : '尚未选择文件' }}
        </span>
        <el-button type="primary" :icon="CircleCheck" :loading="yanzhengZhong" @click="kaishiYanzheng">
          开始验真
        </el-button>
      </div>

      <el-alert
        v-if="yanzhengJieguo"
        :type="yanzhengLeixing"
        :title="yanzhengJieguo.xiaoxi"
        show-icon
        :closable="false"
        class="yanzheng-jieguo"
      >
        <div class="yanzheng-xiangqing">
          <div class="yanzheng-hang">
            <span>待检文件：{{ yanzhengJieguo.shangchuanWenjianming || '-' }}</span>
            <span v-if="yanzhengJieguo.suyuanMa">溯源码：{{ yanzhengJieguo.suyuanMa }}</span>
          </div>
          <div class="yanzheng-hash sy-dengkuan">
            文件 SHA-256：{{ yanzhengJieguo.shangchuanHash }}
          </div>
          <div v-if="xiangguanDanzhengJilu.length > 0" class="pipei-liebiao">
            <div class="pipei-toubu">{{ yanzhengJieguo.heyanTongguo ? '命中链上存证记录' : '相关链上单证记录' }}</div>
            <div
              v-for="jilu in xiangguanDanzhengJilu"
              :key="`${jilu.qukuaiSuoyin}-${jilu.danzhengHash}`"
              class="pipei-xiang"
            >
              <div class="pipei-zhuti">
                <el-tag size="small" type="success" effect="plain">区块 #{{ jilu.qukuaiSuoyin }}</el-tag>
                <span class="pipei-wenben">
                  {{ jilu.suyuanMa || '-' }} · {{ jilu.shangpinMingcheng || '-' }} · {{ jilu.huanjieMingcheng || '-' }}
                </span>
                <span class="pipei-danzheng">{{ jilu.danzhengMingcheng || '-' }}</span>
              </div>
              <div class="pipei-hash sy-dengkuan">{{ jilu.danzhengHash }}</div>
            </div>
          </div>
          <div v-else-if="!yanzhengJieguo.heyanTongguo" class="pipei-kong">
            未检索到指纹匹配的链上存证记录
          </div>
        </div>
      </el-alert>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { CircleCheck, Document, EditPen, Location, Search } from '@element-plus/icons-vue';
import { huoquShangpinLiebiao } from '../api/shangpinApi.js';
import { chaxunSuyuanShijianzhou } from '../api/suyuanApi.js';
import { heyanDanzhengWenjian } from '../api/danzhengApi.js';
import {
  syDuanHaxi,
  syGeshihuaShijian,
  syGeshihuaWenjianDaxiao,
} from '../gongju/syGeshihua.js';
import { huanjieMingchengZidian, syHuoquJuesePeizhi } from '../gongju/jueseZidian.js';

const route = useRoute();
const router = useRouter();

const chaxunMa = ref('');
const chaxunZhong = ref(false);
const chaxunCuowu = ref('');
const jieguo = ref(null);
const kuaisuShangpinLiebiao = ref([]);

const wenjianShuru = ref(null);
const yanzhengWenjian = ref(null);
const yanzhengSuyuanMa = ref('');
const yanzhengZhong = ref(false);
const yanzhengJieguo = ref(null);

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

function huoquHuanjieLabel(shijian) {
  return shijian.huanjieMingcheng || huanjieMingchengZidian[shijian.huanjie] || shijian.huanjie || '-';
}

function huoquJueseMingcheng(juese) {
  return syHuoquJuesePeizhi(juese)?.mingcheng || juese || '-';
}

function huoquQianmingZhuangtai(shijian) {
  if (!shijian.youQianming) {
    return { type: 'info', wenben: '历史无签名区块' };
  }
  if (shijian.qianmingYouxiao === true) {
    return { type: 'success', wenben: 'Ed25519 签名有效' };
  }
  return { type: 'danger', wenben: '签名验真失败' };
}

function shijianzhouLeixing(shijian) {
  if (shijian.qianmingYouxiao === true) {
    return 'success';
  }
  if (shijian.qianmingYouxiao === false) {
    return 'danger';
  }
  return 'info';
}

const yanzhengLeixing = computed(() => {
  const jieguoYanzheng = yanzhengJieguo.value;
  if (!jieguoYanzheng) {
    return 'info';
  }
  if (jieguoYanzheng.heyanTongguo) {
    return 'success';
  }
  if (jieguoYanzheng.zhuangtai === 'yicuangai' || jieguoYanzheng.zhuangtai === 'lian_yichang') {
    return 'error';
  }
  return 'warning';
});

const xiangguanDanzhengJilu = computed(() => {
  const jieguoYanzheng = yanzhengJieguo.value;
  if (!jieguoYanzheng) {
    return [];
  }
  if (Array.isArray(jieguoYanzheng.pipeiJilu) && jieguoYanzheng.pipeiJilu.length > 0) {
    return jieguoYanzheng.pipeiJilu;
  }
  if (Array.isArray(jieguoYanzheng.lianshangDanzhengLiebiao)) {
    return jieguoYanzheng.lianshangDanzhengLiebiao;
  }
  return [];
});

async function jiazaiKuaisuShangpin() {
  try {
    const qingqiuJieguo = await huoquShangpinLiebiao();
    kuaisuShangpinLiebiao.value = (qingqiuJieguo.shuju || []).slice(0, 8);
  } catch (err) {
    kuaisuShangpinLiebiao.value = [];
  }
}

async function chaxunSuyuan(suyuanMa) {
  const mubiaoMa = (suyuanMa || '').trim();
  if (!mubiaoMa) {
    ElMessage.warning('请输入要查询的溯源码');
    return;
  }

  chaxunZhong.value = true;
  chaxunCuowu.value = '';
  try {
    const qingqiuJieguo = await chaxunSuyuanShijianzhou(mubiaoMa);
    jieguo.value = qingqiuJieguo;
    yanzhengSuyuanMa.value = mubiaoMa;
  } catch (err) {
    jieguo.value = null;
    chaxunCuowu.value = err.message || '查询失败，请确认业务后端与区块链节点已启动';
  } finally {
    chaxunZhong.value = false;
  }
}

function chuliChaxun() {
  chaxunSuyuan(chaxunMa.value);
}

function dianjiKuaisu(suyuanMa) {
  chaxunMa.value = suyuanMa;
  chaxunSuyuan(suyuanMa);
}

function quLuru() {
  const suyuanMa = (chaxunMa.value || jieguo.value?.suyuanMa || '').trim();
  router.push({ path: '/luru', query: suyuanMa ? { suyuanMa } : {} });
}

function xuanzeYanzhengWenjian() {
  wenjianShuru.value?.click();
}

function chuliYanzhengWenjianXuanze(shijian) {
  const wenjian = shijian.target?.files?.[0] || null;
  yanzhengWenjian.value = wenjian;
  yanzhengJieguo.value = null;
  if (shijian.target) {
    shijian.target.value = '';
  }
}

async function kaishiYanzheng() {
  if (!yanzhengWenjian.value) {
    ElMessage.warning('请先选择待验真的单证原件');
    return;
  }
  yanzhengZhong.value = true;
  try {
    const qingqiuJieguo = await heyanDanzhengWenjian(
      yanzhengWenjian.value,
      (yanzhengSuyuanMa.value || '').trim()
    );
    yanzhengJieguo.value = qingqiuJieguo;
    if (qingqiuJieguo.heyanTongguo) {
      ElMessage.success(qingqiuJieguo.xiaoxi || '单证验真通过');
    } else {
      ElMessage.warning(qingqiuJieguo.xiaoxi || '单证验真未通过');
    }
  } catch (err) {
    ElMessage.error(err.message || '单证验真请求失败');
  } finally {
    yanzhengZhong.value = false;
  }
}

watch(
  () => route.query.suyuanMa,
  (xinZhi) => {
    const ma = typeof xinZhi === 'string' ? xinZhi.trim() : '';
    if (ma && ma !== jieguo.value?.suyuanMa) {
      chaxunMa.value = ma;
      chaxunSuyuan(ma);
    }
  }
);

onMounted(async () => {
  await jiazaiKuaisuShangpin();
  const ma = typeof route.query.suyuanMa === 'string' ? route.query.suyuanMa.trim() : '';
  if (ma) {
    chaxunMa.value = ma;
    await chaxunSuyuan(ma);
  }
});
</script>

<style scoped>
.chaxun-toubu {
  margin-top: 16px;
  margin-bottom: 16px;
}

.chaxun-qu {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chaxun-shuru-hang {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.chaxun-shuru {
  flex: 1;
  min-width: 240px;
}

.kuaisu-hang {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.kuaisu-biaoqian {
  font-size: 12px;
  color: var(--sy-cizi);
}

.kuaisu-tag {
  transition: transform 0.16s var(--sy-tanxing-quxian), border-color 0.2s ease;
}

.kuaisu-tag:hover {
  transform: translateY(-1px);
}

.kong-zhuangtai {
  margin-bottom: 16px;
  padding: 42px 20px;
  border-radius: 14px;
  border: 1px solid var(--sy-kapian-biankuang);
  background-color: var(--sy-kapian-beijing);
  backdrop-filter: saturate(180%) blur(18px);
  box-shadow: var(--sy-kapian-yinying);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.kong-tubiao {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 122, 255, 0.1);
  color: #007aff;
}

.kong-biaoti {
  font-size: 16px;
  font-weight: 600;
  color: var(--sy-zhuzi);
}

.kong-shuoming {
  max-width: 460px;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--sy-cizi);
}

.jiazai-zhanwei {
  min-height: 180px;
  margin-bottom: 16px;
  border-radius: 14px;
}

.chanpin-gaikuang {
  margin-bottom: 16px;
}

.gaikuang-hang {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.chanpin-zhuti {
  flex: 1;
  min-width: 300px;
}

.chanpin-biaoti-hang {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.chanpin-ming {
  margin: 0;
  font-size: 19px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--sy-zhuzi);
}

.chanpin-xinxi-ge {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px 18px;
}

.chanpin-xiang {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.xiang-biaoqian {
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.xiang-zhi {
  font-size: 13px;
  font-weight: 500;
  color: var(--sy-zhuzi);
  word-break: break-all;
}

.tongji-ge {
  display: grid;
  grid-template-columns: repeat(3, minmax(84px, 1fr));
  gap: 10px;
  min-width: 280px;
}

.tongji-ka {
  padding: 14px 12px;
  border-radius: 12px;
  border: 1px solid rgba(60, 60, 67, 0.06);
  background-color: rgba(242, 244, 248, 0.74);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.tongji-shu {
  font-size: 24px;
  font-weight: 700;
  color: #007aff;
  line-height: 1.1;
}

.tongji-lu {
  color: #1f8f34;
}

.tongji-biaoqian {
  font-size: 12px;
  color: var(--sy-cizi);
}

.shijianzhou-kapian {
  margin-bottom: 16px;
}

.kapian-fubiao {
  margin-top: 4px;
  font-size: 12px;
  color: var(--sy-cizi);
}

.toubu-jindu {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.shijianzhou {
  padding: 6px 4px 0;
}

.shijian-ka {
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid rgba(60, 60, 67, 0.08);
  background-color: rgba(255, 255, 255, 0.72);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
}

.shijian-toubu {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.shijian-huanjie {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.shijian-didian {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12.5px;
  color: var(--sy-cizi);
}

.shijian-xinxi-ge {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px 16px;
}

.shijian-xinxi {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  font-size: 12.5px;
  color: var(--sy-zhuzi);
  word-break: break-all;
}

.xinxi-biaoqian {
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.kuaigao-lan {
  color: #007aff;
  font-weight: 700;
}

.beizhu-hang {
  margin-top: 10px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--sy-zhuzi);
}

.danzheng-tiaomu {
  margin-top: 10px;
  padding: 8px 12px;
  border-radius: 8px;
  background-color: rgba(0, 122, 255, 0.06);
  display: flex;
  align-items: center;
  gap: 8px;
}

.danzheng-tubiao {
  color: #007aff;
  flex-shrink: 0;
}

.danzheng-wenben {
  min-width: 0;
  font-size: 12.5px;
  color: var(--sy-zhuzi);
}

.danzheng-mingcheng {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.danzheng-hash {
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.shijian-dibu {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed rgba(60, 60, 67, 0.12);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 18px;
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.dibu-haxi b {
  color: var(--sy-zhuzi);
  font-weight: 500;
}

.dibu-qianming {
  margin-left: auto;
  color: #1f8f34;
}

.yanzheng-kapian {
  margin-bottom: 8px;
}

.yanzheng-gongju {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.yanzheng-shuru {
  width: 270px;
}

.yincang-shuru {
  display: none;
}

.xuanzhong-wenjian {
  max-width: 320px;
  font-size: 12.5px;
  color: var(--sy-cizi);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.yanzheng-jieguo {
  margin-top: 14px;
}

.yanzheng-xiangqing {
  margin-top: 4px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12.5px;
  line-height: 1.5;
}

.yanzheng-hang {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
}

.yanzheng-hash {
  font-size: 11.5px;
  word-break: break-all;
}

.pipei-liebiao {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 2px;
}

.pipei-toubu {
  font-size: 12px;
  font-weight: 600;
}

.pipei-xiang {
  padding: 8px 10px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.62);
  border: 1px solid rgba(60, 60, 67, 0.08);
}

.pipei-zhuti {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12.5px;
}

.pipei-danzheng {
  color: var(--sy-cizi);
}

.pipei-hash {
  margin-top: 4px;
  font-size: 11px;
  color: var(--sy-cizi);
  word-break: break-all;
}

.pipei-kong {
  font-size: 12px;
  color: var(--sy-cizi);
}

@media (max-width: 960px) {
  .chanpin-xinxi-ge {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .shijian-xinxi-ge {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .tongji-ge {
    grid-template-columns: repeat(3, 1fr);
    width: 100%;
  }
}

@media (max-width: 640px) {
  .chanpin-xinxi-ge,
  .shijian-xinxi-ge {
    grid-template-columns: 1fr;
  }

  .dibu-qianming {
    margin-left: 0;
  }
}
</style>