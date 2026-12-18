<template>
  <div class="liuzhuanluru sy-yemian">
    <div class="sy-yemiantoubu">
      <div>
        <h2 class="sy-yemianbiaoti">跨境流转与存证</h2>
        <p class="sy-fubiaoti">
          完成商品批次建档、电子单证哈希存证，并由对应角色私钥签名后路由上链。
        </p>
      </div>
      <el-button :icon="Refresh" :loading="shuaxinZhong" @click="shuaxinQuanbu">刷新数据</el-button>
    </div>

    <div class="liucheng-tishi">
      <div class="liucheng-xiang">
        <span class="liucheng-hao">01</span>
        <div>
          <div class="liucheng-ming">商品批次建档</div>
          <div class="liucheng-shuo">生成唯一溯源码并落盘链下档案</div>
        </div>
      </div>
      <div class="liucheng-jiantou">›</div>
      <div class="liucheng-xiang">
        <span class="liucheng-hao">02</span>
        <div>
          <div class="liucheng-ming">电子单证存证</div>
          <div class="liucheng-shuo">上传原件并生成 SHA-256 指纹</div>
        </div>
      </div>
      <div class="liucheng-jiantou">›</div>
      <div class="liucheng-xiang">
        <span class="liucheng-hao">03</span>
        <div>
          <div class="liucheng-ming">签名流转上链</div>
          <div class="liucheng-shuo">角色私钥签名后路由节点出块</div>
        </div>
      </div>
    </div>

    <el-row :gutter="16" class="shangban-hang">
      <el-col :xs="24" :lg="15">
        <el-card shadow="never" class="sy-kapian shangpin-dangan">
          <template #header>
            <div class="sy-mokuaitoubu">
              <div>
                <div class="sy-mokuaibiaoti">商品批次建档</div>
                <div class="kapian-fubiao">登记跨境商品档案，系统自动生成不重复的 FTP 溯源码</div>
              </div>
              <el-tag type="primary" effect="plain" round>共 {{ shangpinLiebiao.length }} 个批次</el-tag>
            </div>
          </template>

          <el-form :model="shangpinBiaodan" label-position="top" class="dangan-biaodan">
            <el-row :gutter="12">
              <el-col :xs="24" :sm="12">
                <el-form-item label="商品编码" required>
                  <el-input v-model="shangpinBiaodan.shangpinBianma" placeholder="如 SP-2402-001" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12">
                <el-form-item label="商品名称" required>
                  <el-input v-model="shangpinBiaodan.shangpinMingcheng" placeholder="如 澳大利亚进口成人奶粉" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="8">
                <el-form-item label="原产地">
                  <el-input v-model="shangpinBiaodan.yuanchandi" placeholder="澳大利亚" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="8">
                <el-form-item label="规格">
                  <el-input v-model="shangpinBiaodan.guige" placeholder="900g/罐" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="8">
                <el-form-item label="批次号">
                  <el-input v-model="shangpinBiaodan.piciHao" placeholder="留空自动生成" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="16">
                <el-form-item label="自定义溯源码">
                  <el-input v-model="shangpinBiaodan.suyuanMa" placeholder="留空由系统自动生成（推荐）" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="8" class="anniu-duiqi">
                <el-button type="primary" :icon="Plus" :loading="chuangjianZhong" @click="chuliJianDang">
                  建档并生成溯源码
                </el-button>
              </el-col>
            </el-row>
          </el-form>

          <el-table
            v-loading="shangpinJiazaiZhong"
            :data="shangpinLiebiao"
            size="small"
            max-height="238"
            class="dangan-biaoge"
          >
            <el-table-column label="溯源码" width="142">
              <template #default="{ row }">
                <span class="suyuanma-wenben sy-dengkuan">{{ row.suyuanMa }}</span>
              </template>
            </el-table-column>
            <el-table-column label="商品名称 / 批次号" min-width="160">
              <template #default="{ row }">
                <div class="shangpin-ming" :title="row.shangpinMingcheng">{{ row.shangpinMingcheng }}</div>
                <div class="shangpin-pici" :title="row.piciHao">{{ row.piciHao }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="shangpinBianma" label="商品编码" width="108" show-overflow-tooltip />
            <el-table-column prop="yuanchandi" label="原产地" width="76" show-overflow-tooltip />
            <el-table-column prop="guige" label="规格" width="78" show-overflow-tooltip />
            <el-table-column label="操作" width="64">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="xuanzeShangpin(row)">选用</el-button>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无商品批次，请先在上方完成建档" :image-size="64" />
            </template>
          </el-table>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="9">
        <el-card shadow="never" class="sy-kapian dianzi-danzheng">
          <template #header>
            <div class="sy-mokuaitoubu">
              <div>
                <div class="sy-mokuaibiaoti">电子单证存证</div>
                <div class="kapian-fubiao">原件存于链下 uploads/，仅将 SHA-256 指纹记录上链</div>
              </div>
              <el-tag type="success" effect="plain" round>共 {{ danzhengLiebiao.length }} 份</el-tag>
            </div>
          </template>

          <el-upload
            drag
            class="danzheng-shangchuan"
            :show-file-list="false"
            :disabled="shangchuanZhong"
            :http-request="chuliShangchuanDanzheng"
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              {{ shangchuanZhong ? '正在计算 SHA-256 并存证...' : '拖拽电子单证到此处，或 点击上传' }}
            </div>
            <template #tip>
              <div class="el-upload__tip">支持 PDF / 图片 / 办公文档等，单个文件不超过 10MB</div>
            </template>
          </el-upload>

          <div v-loading="danzhengJiazaiZhong" class="danzheng-liebiao">
            <div
              v-for="danzheng in danzhengLiebiao"
              :key="danzheng.danzhengBianhao"
              class="danzheng-xiang"
              :class="{ 'danzheng-xuanzhong': xuanzhongDanzhengBianhao === danzheng.danzhengBianhao }"
            >
              <div class="danzheng-toubu">
                <div class="danzheng-ming" :title="danzheng.danzhengMingcheng">
                  <el-icon class="danzheng-tubiao"><Document /></el-icon>
                  <span>{{ danzheng.danzhengMingcheng }}</span>
                </div>
                <el-tag size="small" effect="plain">{{ syGeshihuaWenjianDaxiao(danzheng.wenjianDaxiao) }}</el-tag>
              </div>
              <div class="danzheng-haxi sy-dengkuan" :title="danzheng.danzhengHash">
                SHA-256：{{ syDuanHaxi(danzheng.danzhengHash, 16, 12) }}
              </div>
              <div class="danzheng-dibu">
                <span class="danzheng-shijian">{{ geshihuaShijianAnquan(danzheng.shangchuanShijian) }}</span>
                <div class="danzheng-anniu">
                  <a
                    class="xiazai-lianjie"
                    :href="pinjieXiazaiDizhi(danzheng.danzhengBianhao)"
                    target="_blank"
                    rel="noopener"
                  >
                    <el-icon><Download /></el-icon>下载
                  </a>
                  <el-button link type="primary" size="small" @click="xuanzeDanzheng(danzheng)">
                    {{ xuanzhongDanzhengBianhao === danzheng.danzhengBianhao ? '已关联上链' : '用于上链' }}
                  </el-button>
                </div>
              </div>
            </div>
            <el-empty
              v-if="!danzhengJiazaiZhong && danzhengLiebiao.length === 0"
              description="暂未上传电子单证"
              :image-size="58"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card id="liuzhuan-shijian-card" shadow="never" class="sy-kapian liuzhuan-shijian">
      <template #header>
        <div class="sy-mokuaitoubu">
          <div>
            <div class="sy-mokuaibiaoti">流转事件签名上链</div>
            <div class="kapian-fubiao">
              选择商品批次、操作角色与流转环节，后端自动使用 Ed25519 私钥签名并路由到对应链节点出块
            </div>
          </div>
          <el-tag v-if="xuanzhongDanzheng" type="success" effect="light" closable @close="qingchuDanzheng">
            已关联单证：{{ xuanzhongDanzheng.danzhengMingcheng }}
          </el-tag>
        </div>
      </template>

      <el-form :model="shijianBiaodan" label-position="top" class="shijian-biaodan">
        <el-row :gutter="14">
          <el-col :xs="24" :md="8">
            <el-form-item label="商品批次（溯源码）" required>
              <el-select
                v-model="shijianBiaodan.suyuanMa"
                filterable
                allow-create
                default-first-option
                placeholder="请选择或输入溯源码"
                class="man-kuan"
              >
                <el-option
                  v-for="shangpin in shangpinLiebiao"
                  :key="shangpin.suyuanMa"
                  :label="`${shangpin.suyuanMa} · ${shangpin.shangpinMingcheng}`"
                  :value="shangpin.suyuanMa"
                />
              </el-select>
              <div v-if="xuanzhongShangpin" class="ziduan-tishi">
                {{ xuanzhongShangpin.shangpinMingcheng }} · {{ xuanzhongShangpin.yuanchandi }} · {{ xuanzhongShangpin.guige }}
              </div>
              <div v-else-if="shangpinLiebiao.length === 0" class="ziduan-tishi tishi-jinggao">
                暂无商品批次，请先在上方完成商品建档
              </div>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :md="8">
            <el-form-item label="操作角色" required>
              <el-radio-group v-model="shijianBiaodan.caozuoJuese" @change="chuliJueseBianhua">
                <el-radio-button
                  v-for="juese in jueseXuanxiangLiebiao"
                  :key="juese.juese"
                  :value="juese.juese"
                >
                  {{ juese.mingcheng }}
                </el-radio-button>
              </el-radio-group>
              <div class="ziduan-tishi">{{ dangqianJuese?.jiedianShuoming }}</div>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :md="8">
            <el-form-item label="流转环节" required>
              <el-select v-model="shijianBiaodan.huanjie" class="man-kuan">
                <el-option
                  v-for="huanjie in keyongHuanjieLiebiao"
                  :key="huanjie.value"
                  :label="huanjie.label"
                  :value="huanjie.value"
                />
              </el-select>
              <div class="ziduan-tishi">仅展示当前角色有权提交的环节</div>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :md="8">
            <el-form-item label="操作地点" required>
              <el-input v-model="shijianBiaodan.didian" placeholder="请输入操作地点" clearable />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :md="10">
            <el-form-item label="备注说明">
              <el-input
                v-model="shijianBiaodan.beizhu"
                placeholder="如集装箱号、温控记录等（可选）"
                clearable
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :md="6">
            <el-form-item label="关联单证">
              <el-select v-model="xuanzhongDanzhengBianhao" clearable placeholder="可选：选择已存证单证" class="man-kuan">
                <el-option
                  v-for="danzheng in danzhengLiebiao"
                  :key="danzheng.danzhengBianhao"
                  :label="`${danzheng.danzhengMingcheng}（${syDuanHaxi(danzheng.danzhengHash, 8, 6)}）`"
                  :value="danzheng.danzhengBianhao"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <div class="tijiao-hang">
          <el-button
            type="primary"
            size="large"
            :icon="Promotion"
            :loading="tijiaoZhong"
            :disabled="shangpinLiebiao.length === 0"
            @click="tijiaoShijian"
          >
            签名并提交上链
          </el-button>
          <span class="tijiao-shuoming">
            提交后将自动附带角色数字签名，并路由到对应角色节点出块、广播至全联盟链
          </span>
        </div>
      </el-form>

      <el-alert v-if="zuijinJieguo" class="jieguo-tishi" type="success" :closable="false" show-icon>
        <template #title>
          流转事件已上链 · 区块 #{{ zuijinJieguo.qukuai?.index }} · {{ syDuanHaxi(zuijinJieguo.qukuai?.hash, 16, 12) }}
        </template>
        <div class="jieguo-neirong">
          <span>{{ zuijinJieguo.zhaiyao }}</span>
          <el-button link type="primary" @click="quChaxun(zuijinJieguo.suyuanMa)">查看溯源时间轴 →</el-button>
        </div>
      </el-alert>
    </el-card>

    <el-card shadow="never" class="sy-kapian zuijin-kapian">
      <template #header>
        <div class="sy-mokuaitoubu">
          <div>
            <div class="sy-mokuaibiaoti">最新上链流转记录</div>
            <div class="kapian-fubiao">实时读取健康链节点的结构化溯源事件</div>
          </div>
          <el-tag type="info" effect="plain" round>最近 {{ zuijinLiuzhuanLiebiao.length }} 条</el-tag>
        </div>
      </template>

      <el-table v-loading="lianJiazaiZhong" :data="zuijinLiuzhuanLiebiao" size="small">
        <el-table-column label="区块" width="76">
          <template #default="{ row }">
            <span class="kuaigao-wenben sy-shuzidenkuan">#{{ row.index }}</span>
          </template>
        </el-table-column>
        <el-table-column label="溯源码" width="150">
          <template #default="{ row }">
            <span class="sy-dengkuan">{{ row.data?.suyuanMa }}</span>
          </template>
        </el-table-column>
        <el-table-column label="商品名称" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">{{ row.data?.shangpinMingcheng }}</template>
        </el-table-column>
        <el-table-column label="流转环节" width="150">
          <template #default="{ row }">
            <el-tag size="small" effect="light">{{ row.data?.huanjieMingcheng || huanjieMingchengZidian[row.data?.huanjie] || '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作角色" width="120">
          <template #default="{ row }">{{ huoquJueseMingcheng(row.data?.caozuoJuese) }}</template>
        </el-table-column>
        <el-table-column label="操作地点" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">{{ row.data?.didian || '-' }}</template>
        </el-table-column>
        <el-table-column label="上链时间" width="168">
          <template #default="{ row }">
            <span class="shijian-wenben sy-shuzidenkuan">{{ syGeshihuaShijian(row.timestamp) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="92" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="quChaxun(row.data?.suyuanMa)">查看溯源</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无链上流转记录，完成一次签名上链后即可查看" :image-size="70" />
        </template>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Document, Download, Plus, Promotion, Refresh, UploadFilled } from '@element-plus/icons-vue';
import { huoquShangpinLiebiao, chuangjianShangpinDangan } from '../api/shangpinApi.js';
import { huoquDanzhengLiebiao, shangchuanDanzhengWenjian, pinjieXiazaiDizhi } from '../api/danzhengApi.js';
import { tijiaoSuyuanShijian } from '../api/suyuanApi.js';
import { huoquQukuaiLiebiao } from '../api/jiedianApi.js';
import { syDuanHaxi, syGeshihuaWenjianDaxiao, syGeshihuaShijian } from '../gongju/syGeshihua.js';
import {
  huanjieMingchengZidian,
  jueseXuanxiangLiebiao,
  syHuoquJuesePeizhi,
} from '../gongju/jueseZidian.js';

const route = useRoute();
const router = useRouter();

const shangpinLiebiao = ref([]);
const danzhengLiebiao = ref([]);
const zuijinQukuaiLiebiao = ref([]);
const shangpinJiazaiZhong = ref(false);
const danzhengJiazaiZhong = ref(false);
const lianJiazaiZhong = ref(false);
const chuangjianZhong = ref(false);
const shangchuanZhong = ref(false);
const tijiaoZhong = ref(false);
const shuaxinZhong = ref(false);
const zuijinJieguo = ref(null);
const xuanzhongDanzhengBianhao = ref('');

const shangpinBiaodan = reactive({
  shangpinBianma: '',
  shangpinMingcheng: '',
  yuanchandi: '澳大利亚',
  guige: '900g/罐',
  piciHao: '',
  suyuanMa: '',
});

const shijianBiaodan = reactive({
  suyuanMa: '',
  caozuoJuese: 'gongyingshang',
  huanjie: 'chuchang_beian',
  didian: '澳大利亚墨尔本工厂',
  beizhu: '',
});

const dangqianJuese = computed(() => syHuoquJuesePeizhi(shijianBiaodan.caozuoJuese));

const keyongHuanjieLiebiao = computed(() => {
  const liebiao = dangqianJuese.value?.yunxuHuanjie || [];
  return liebiao.map((huanjie) => ({
    value: huanjie,
    label: huanjieMingchengZidian[huanjie] || huanjie,
  }));
});

const xuanzhongShangpin = computed(() => {
  return shangpinLiebiao.value.find((xiang) => xiang.suyuanMa === shijianBiaodan.suyuanMa) || null;
});

const xuanzhongDanzheng = computed(() => {
  return danzhengLiebiao.value.find((xiang) => xiang.danzhengBianhao === xuanzhongDanzhengBianhao.value) || null;
});

const zuijinLiuzhuanLiebiao = computed(() => {
  return [...zuijinQukuaiLiebiao.value]
    .filter((qukuai) => qukuai?.data && typeof qukuai.data === 'object' && qukuai.data.suyuanMa)
    .sort((a, b) => b.index - a.index)
    .slice(0, 6);
});

function huoquJueseMingcheng(juese) {
  return syHuoquJuesePeizhi(juese)?.mingcheng || juese || '-';
}

function geshihuaShijianAnquan(zhi) {
  if (typeof zhi === 'number') {
    return syGeshihuaShijian(zhi);
  }
  const shijianchuo = Date.parse(zhi);
  return Number.isNaN(shijianchuo) ? '-' : syGeshihuaShijian(shijianchuo);
}

async function jiazaiShangpin() {
  shangpinJiazaiZhong.value = true;
  try {
    const jieguo = await huoquShangpinLiebiao();
    shangpinLiebiao.value = jieguo.shuju || [];
    if (!shijianBiaodan.suyuanMa && shangpinLiebiao.value.length > 0) {
      shijianBiaodan.suyuanMa = shangpinLiebiao.value[0].suyuanMa;
    }
  } catch (err) {
    ElMessage.error(err.message || '加载商品档案失败');
  } finally {
    shangpinJiazaiZhong.value = false;
  }
}

async function jiazaiDanzheng() {
  danzhengJiazaiZhong.value = true;
  try {
    const jieguo = await huoquDanzhengLiebiao();
    danzhengLiebiao.value = jieguo.shuju || [];
    if (
      xuanzhongDanzhengBianhao.value &&
      !danzhengLiebiao.value.some((xiang) => xiang.danzhengBianhao === xuanzhongDanzhengBianhao.value)
    ) {
      xuanzhongDanzhengBianhao.value = '';
    }
  } catch (err) {
    ElMessage.error(err.message || '加载单证列表失败');
  } finally {
    danzhengJiazaiZhong.value = false;
  }
}

async function jiazaiZuijinLiuzhuan() {
  lianJiazaiZhong.value = true;
  try {
    const jieguo = await huoquQukuaiLiebiao();
    zuijinQukuaiLiebiao.value = jieguo.qukuaiLiebiao || [];
  } catch (err) {
    // 链节点离线不阻断建档与单证上传，仅提示最新记录暂不可读
    zuijinQukuaiLiebiao.value = [];
  } finally {
    lianJiazaiZhong.value = false;
  }
}

async function shuaxinQuanbu() {
  shuaxinZhong.value = true;
  try {
    await Promise.allSettled([jiazaiShangpin(), jiazaiDanzheng(), jiazaiZuijinLiuzhuan()]);
  } finally {
    shuaxinZhong.value = false;
  }
}

async function chuliJianDang() {
  const shangpinBianma = shangpinBiaodan.shangpinBianma.trim();
  const shangpinMingcheng = shangpinBiaodan.shangpinMingcheng.trim();
  if (!shangpinBianma || !shangpinMingcheng) {
    ElMessage.warning('请填写商品编码与商品名称');
    return;
  }

  chuangjianZhong.value = true;
  try {
    const jieguo = await chuangjianShangpinDangan({
      shangpinBianma,
      shangpinMingcheng,
      yuanchandi: shangpinBiaodan.yuanchandi.trim(),
      guige: shangpinBiaodan.guige.trim(),
      piciHao: shangpinBiaodan.piciHao.trim(),
      suyuanMa: shangpinBiaodan.suyuanMa.trim(),
    });
    const xinShangpin = jieguo.shuju;
    ElMessage.success(`商品建档成功，溯源码：${xinShangpin?.suyuanMa || ''}`);
    shijianBiaodan.suyuanMa = xinShangpin?.suyuanMa || shijianBiaodan.suyuanMa;
    shangpinBiaodan.shangpinBianma = '';
    shangpinBiaodan.shangpinMingcheng = '';
    shangpinBiaodan.piciHao = '';
    shangpinBiaodan.suyuanMa = '';
    await jiazaiShangpin();
    if (xinShangpin?.suyuanMa) {
      shijianBiaodan.suyuanMa = xinShangpin.suyuanMa;
    }
  } catch (err) {
    ElMessage.error(err.message || '商品建档失败');
  } finally {
    chuangjianZhong.value = false;
  }
}

function xuanzeShangpin(shangpin) {
  shijianBiaodan.suyuanMa = shangpin.suyuanMa;
  ElMessage.success(`已选用商品批次 ${shangpin.suyuanMa}`);
  document.getElementById('liuzhuan-shijian-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function chuliShangchuanDanzheng(qingqiu) {
  shangchuanZhong.value = true;
  try {
    const jieguo = await shangchuanDanzhengWenjian(qingqiu.file);
    ElMessage.success(jieguo.xiaoxi || '单证存证成功');
    await jiazaiDanzheng();
    if (jieguo.shuju?.danzhengBianhao) {
      xuanzhongDanzhengBianhao.value = jieguo.shuju.danzhengBianhao;
    }
    qingqiu.onSuccess?.(jieguo);
  } catch (err) {
    ElMessage.error(err.message || '单证上传失败');
    qingqiu.onError?.(err);
  } finally {
    shangchuanZhong.value = false;
  }
}

function xuanzeDanzheng(danzheng) {
  xuanzhongDanzhengBianhao.value = danzheng.danzhengBianhao;
  ElMessage.success(`已关联单证：${danzheng.danzhengMingcheng}`);
}

function qingchuDanzheng() {
  xuanzhongDanzhengBianhao.value = '';
}

function chuliJueseBianhua(juese) {
  const peizhi = syHuoquJuesePeizhi(juese);
  if (!peizhi) {
    return;
  }
  if (!peizhi.yunxuHuanjie.includes(shijianBiaodan.huanjie)) {
    shijianBiaodan.huanjie = peizhi.yunxuHuanjie[0];
  }
  shijianBiaodan.didian = peizhi.morenDidian;
}

async function tijiaoShijian() {
  const suyuanMa = (shijianBiaodan.suyuanMa || '').trim();
  const didian = (shijianBiaodan.didian || '').trim();
  if (!suyuanMa) {
    ElMessage.warning('请选择或输入商品溯源码');
    return;
  }
  if (!didian) {
    ElMessage.warning('请填写操作地点');
    return;
  }

  const danzheng = xuanzhongDanzheng.value;
  const qingqiuTi = {
    suyuanMa,
    caozuoJuese: shijianBiaodan.caozuoJuese,
    huanjie: shijianBiaodan.huanjie,
    didian,
    beizhu: (shijianBiaodan.beizhu || '').trim(),
    danzhengMingcheng: danzheng?.danzhengMingcheng || '',
    danzhengHash: danzheng?.danzhengHash || '',
  };

  tijiaoZhong.value = true;
  try {
    const jieguo = await tijiaoSuyuanShijian(qingqiuTi);
    const jueseMingcheng = dangqianJuese.value?.mingcheng || shijianBiaodan.caozuoJuese;
    zuijinJieguo.value = {
      suyuanMa,
      qukuai: jieguo.qukuai,
      zhaiyao: `${suyuanMa} · ${huanjieMingchengZidian[shijianBiaodan.huanjie] || shijianBiaodan.huanjie} · ${jueseMingcheng} · ${didian}`,
    };
    ElMessage.success(`流转事件上链成功，区块 #${jieguo.qukuai?.index ?? '-'}`);
    shijianBiaodan.beizhu = '';
    xuanzhongDanzhengBianhao.value = '';
    await jiazaiZuijinLiuzhuan();
  } catch (err) {
    ElMessage.error(err.message || '流转事件上链失败');
  } finally {
    tijiaoZhong.value = false;
  }
}

function quChaxun(suyuanMa) {
  if (!suyuanMa) {
    return;
  }
  router.push({ path: '/chaxun', query: { suyuanMa } });
}

onMounted(async () => {
  const chaxunMa = typeof route.query.suyuanMa === 'string' ? route.query.suyuanMa.trim() : '';
  if (chaxunMa) {
    shijianBiaodan.suyuanMa = chaxunMa;
  }
  await Promise.allSettled([jiazaiShangpin(), jiazaiDanzheng(), jiazaiZuijinLiuzhuan()]);
});
</script>

<style scoped>
.liucheng-tishi {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 14px;
  border: 1px solid var(--sy-kapian-biankuang);
  background-color: var(--sy-kapian-beijing);
  box-shadow: var(--sy-kapian-yinying);
}

.liucheng-xiang {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.liucheng-hao {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background-color: rgba(0, 122, 255, 0.12);
  color: #007aff;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.liucheng-ming {
  font-size: 13px;
  font-weight: 600;
  color: var(--sy-zhuzi);
}

.liucheng-shuo {
  margin-top: 2px;
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.liucheng-jiantou {
  color: #b6c2d2;
  font-size: 22px;
  line-height: 1;
  flex-shrink: 0;
}

.shangban-hang {
  margin-bottom: 16px;
}

.shangban-hang .el-col {
  margin-bottom: 16px;
}

.shangpin-dangan,
.dianzi-danzheng {
  height: 100%;
}

.kapian-fubiao {
  margin-top: 4px;
  font-size: 12px;
  color: var(--sy-cizi);
}

.dangan-biaodan :deep(.el-form-item) {
  margin-bottom: 12px;
}

.dangan-biaodan :deep(.el-form-item__label),
.shijian-biaodan :deep(.el-form-item__label) {
  padding-bottom: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--sy-cizi);
}

.anniu-duiqi {
  display: flex;
  align-items: flex-end;
}

.anniu-duiqi .el-button {
  width: 100%;
  margin-bottom: 12px;
}

.dangan-biaoge {
  width: 100%;
}

.suyuanma-wenben {
  font-size: 12px;
  font-weight: 600;
  color: #007aff;
}

.shangpin-ming {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--sy-zhuzi);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shangpin-pici {
  margin-top: 2px;
  font-size: 11px;
  color: var(--sy-cizi);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.danzheng-shangchuan :deep(.el-upload-dragger) {
  padding: 18px 12px;
  border-radius: 12px;
  border: 1px dashed rgba(0, 122, 255, 0.35);
  background-color: rgba(0, 122, 255, 0.04);
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.danzheng-shangchuan :deep(.el-upload-dragger:hover) {
  border-color: #007aff;
  background-color: rgba(0, 122, 255, 0.08);
}

.danzheng-shangchuan :deep(.el-icon--upload) {
  margin-bottom: 6px;
  font-size: 34px;
  color: #007aff;
}

.danzheng-shangchuan :deep(.el-upload__text) {
  font-size: 13px;
  color: var(--sy-zhuzi);
}

.danzheng-shangchuan :deep(.el-upload__tip) {
  margin-top: 6px;
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.danzheng-liebiao {
  margin-top: 12px;
  min-height: 84px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 286px;
  overflow-y: auto;
}

.danzheng-xiang {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(60, 60, 67, 0.08);
  background-color: rgba(242, 244, 248, 0.6);
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.danzheng-xuanzhong {
  border-color: rgba(0, 122, 255, 0.42);
  background-color: rgba(0, 122, 255, 0.07);
}

.danzheng-toubu {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.danzheng-ming {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--sy-zhuzi);
}

.danzheng-ming span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.danzheng-tubiao {
  color: #007aff;
  flex-shrink: 0;
}

.danzheng-haxi {
  margin-top: 5px;
  font-size: 11.5px;
  color: var(--sy-cizi);
}

.danzheng-dibu {
  margin-top: 7px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.danzheng-shijian {
  font-size: 11.5px;
  color: var(--sy-cizi);
  font-variant-numeric: tabular-nums;
}

.danzheng-anniu {
  display: flex;
  align-items: center;
  gap: 12px;
}

.xiazai-lianjie {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  color: #007aff;
  text-decoration: none;
}

.xiazai-lianjie:hover {
  text-decoration: underline;
}

.liuzhuan-shijian {
  margin-bottom: 16px;
}

.man-kuan {
  width: 100%;
}

.ziduan-tishi {
  margin-top: 4px;
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--sy-cizi);
}

.tishi-jinggao {
  color: #b25e00;
}

.tijiao-hang {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  padding-top: 4px;
}

.tijiao-shuoming {
  font-size: 12px;
  color: var(--sy-cizi);
}

.jieguo-tishi {
  margin-top: 16px;
}

.jieguo-neirong {
  margin-top: 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 12.5px;
}

.zuijin-kapian {
  margin-bottom: 8px;
}

.kuaigao-wenben {
  font-size: 12px;
  font-weight: 700;
  color: #007aff;
}

.shijian-wenben {
  font-size: 12px;
  color: var(--sy-cizi);
}

@media (max-width: 900px) {
  .liucheng-tishi {
    flex-direction: column;
    align-items: stretch;
  }

  .liucheng-jiantou {
    display: none;
  }
}
</style>