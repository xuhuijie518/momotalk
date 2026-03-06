<script setup>
import { ref, onMounted, inject } from 'vue'
import request from '@/request';
import { ElMessage } from 'element-plus'

const input = ref('');
const onSearch = () => {
  getStudentlist(true);
  content.value.scrollTo({
    top: 0, 
    behavior: 'smooth'
  });
};

const ifAsc = ref(true);
let nameAsc = ref('asc');
const changeAsc = () => {
  ifAsc.value = ! ifAsc.value;
  if (ifAsc.value) {
    nameAsc.value = 'asc'
  } else {
    nameAsc.value = 'desc'
  }
  getStudentlist(true);
  content.value.scrollTo({
    top: 0, 
    behavior: 'smooth'
  });
}

const studentslist = ref([]);
const pageNum = ref(1); // 当前页码
const loading = ref(false); // 防止重复加载
const hasMore = ref(true); // 是否还有更多数据
// 定义获取数据的方法
const getStudentlist = async (reset = false) => {
  if (loading.value) return;
	// 如果是重置搜索或第一页加载
	if (reset) {
		pageNum.value = 1;
		hasMore.value = true;
	}

  // 如果没有更多数据了，直接返回
  if (!hasMore.value) return;
	loading.value = true;

  let params = {
    page: pageNum.value,
    page_size: 50,
    character_data_search: input.value,
    name: input.value
  }

  if (filter_sort.value === 1) {
    params.name_sort = nameAsc.value
  } else if (filter_sort.value === 2) {
    params.birthday_sort = nameAsc.value
  }
  if (filter_f1.value === 1) {
    params.is_install = true;
  } else if (filter_f1.value === 2) {
    params.is_install = false;
  }

  if (filter_f2.value === 1) {
    params.is_skin = true;
  }

  try {
    const response = await request.get('/v1/data/students', params)
    console.log(response)
    const result = response.data;
    if (result.code == 2000) {
      const data = result.data.students;
      if (reset) {
        studentslist.value = data || [];
      } else {
        studentslist.value = [...studentslist.value, ...(data || [])];
      }
      // 判断是否还有更多数据
      if (data && data.length < 50) {
        hasMore.value = false;
      } else {
        pageNum.value += 1;
      }
    } else {
        ElMessage.error('未知异常，请联系管理员');
        studentslist.value = [];
    }
  } catch (error) {
    ElMessage.error('未知异常，请联系管理员');
    console.error('Error fetching data:', error);
    if (reset) {
      studentslist.value = [];
    }
  } finally {
		loading.value = false;
	}
};
onMounted(() => {
  getStudentlist(true);
});

const content = ref(null);
const handleScroll = () => {
	// 检查是否滚动到底部
	const { scrollTop, scrollHeight, clientHeight } = content.value;
	const isBottom = scrollHeight - scrollTop <= clientHeight + 50; // 距离底部50px时触发
	if (isBottom && !loading.value && hasMore.value) {
		getStudentlist();
	}
};

const show = ref(false);
let filter_sort = ref(1);
let filter_sort_c = ref(1);
const sort_select = (value) => {
  filter_sort.value = value;
};

let filter_f1 = ref(1);
const f1_select = () => {
  if (filter_f1.value == 3) {
    filter_f1.value = 1;
  } else {
    filter_f1.value += 1;
  }
};
let filter_f2 = ref(2);
const f2_select = () => {
  if (filter_f2.value == 2) {
    filter_f2.value = 1;
  } else {
    filter_f2.value += 1;
  }
};
const filter_confirm = () => {
  getStudentlist(true);
  filter_sort_c.value = filter_sort.value;
  show.value = false;
  content.value.scrollTo({
    top: 0, 
    behavior: 'smooth'
  });
};

const selectedId = inject('selectedId')
const selectstd = (id) => {
  selectedId.value = id;
  console.log(selectedId.value)
};
</script>

<template>
  <div class="list">
    <div class="filterbox">
      <div class="input">
        <el-input
          v-model="input"
          style="width: 100%"
          placeholder="输入名称"
          @input="onSearch"
        >
          <template #prefix>
            <img 
              src="/src/assets/search.png" 
              alt="icon" 
              style="width: 1.2vw; height: 1.2vw; margin-left: 0.8vw;" 
            />
          </template>
        </el-input>
      </div>
      <div class="filter" @click="show = !show">
        <div class="filter-content">
          <span v-if="filter_sort_c == 1">名称</span>
          <span v-else>生日</span>
        </div>
      </div>
      <div class="filter2" @click="changeAsc">
        <div class="filter-content">
          <img src="/src/assets/f1.png"/>
          <img :src="ifAsc ? '/src/assets/f2.png' : '/src/assets/f3.png'" />
        </div>
      </div>
    </div>
    <div class="students" ref="content" @scroll="handleScroll">
      <div class="std" v-for="(item, index) in studentslist" :key="index" @click="selectstd(item.id)">
        <div class="avator">
          <img :src="item.avatar" loading="lazy"/>
        </div>
        <div class="itd">
          <div class="stdname">{{ item.given_name }}<span v-if="item.skin">（{{ item.skin }}）</span></div>
          <div class="stdtag"></div>
        </div>
      </div>
    </div>
    <transition name="el-fade-in-linear">
      <div class="fbox" v-if="show">
        <div class="sort_t">
          <span>排序</span>
          <div class="close" @click="show = false">
            <img src="/src/assets/close.png" />
          </div>
        </div>
        <div class="sort_box">
          <div class="sort_child" :class="{ 'sort_active': filter_sort == 1 }" @click="sort_select(1)">名称</div>
          <div class="sort_child" :class="{ 'sort_active': filter_sort == 2 }" @click="sort_select(2)">生日</div>
        </div>
        <div class="filter_t">
          筛选
        </div>
        <div class="sort_box">
          <div class="sort_child" :class="{ 'sort_active': filter_f1 != 3 }" @click="f1_select()"><span v-if="filter_f1 == 1">已</span><span v-if="filter_f1 == 2">未</span><span v-if="filter_f1 == 3">是否</span>实装</div>
          <div class="sort_child" :class="{ 'sort_active': filter_f2 == 1 }" @click="f2_select()">换装</div>
        </div>
        <div class="okbtn">
          <div @click="filter_confirm">OK</div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
img {
  width: 100%;
  height: auto;
}
.list {
  width: 100%;
  height: 100%;
  background-color: #f3f7f8;
  border-right: 0.5px solid #e1e7ec;;
  position: relative;
}
.filterbox {
  position: absolute;
  width: 100%;
  height: 12%;
  border-bottom: 2.5px solid #e1e7ec;
  display: flex;
  align-items: center;
  padding: 0 2vw;
}
.input {
  width: 62%;
  height: 100%;
  display: flex;
  align-items: center;
}
:deep(.el-input__wrapper) {
  border-radius: 10vw;
  border: 2px solid #dce5ec;
	padding: 0;
}
:deep(.el-input__inner) {
	font-size: 1.2vw;
  font-family: Blueaka;
  color: #000;
	height: 5vh;
	line-height: 8vw;
	padding: 0;
}
.filter {
  width: 17%;
  height: 60%;
  margin-left: 1.5vw;
  background-color: #fff;
  border-radius: 0.3vw;
  box-shadow: -1px 2px 5px rgba(0,0,0,0.2);
  transform: skew(-15deg);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}
.filter:hover {
  background-color: #e1e7ec;
}
.filter::after {
  content: "";
  position: absolute;
  top: 5px;
  right: 5px;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 0 0.7vw 0.7vw 0;
  border-color: transparent #4c5b70 transparent transparent;
}
.filter-content {
  transform: skew(15deg);
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-family: Blueaka;
  font-size: 1.2vw;
  color: #000;
}

.filter2 {
  width: 14%;
  height: 60%;
  margin-left: 0.7vw;
  background-color: #fff;
  border-radius: 0.3vw;
  box-shadow: -1px 2px 5px rgba(0,0,0,0.2);
  transform: skew(-15deg);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}
.filter2:hover {
  background-color: #e1e7ec;
}
.filter-content img {
  height: 2.8vh;
  width: auto;
}

.students {
  position: absolute;
  width: 100%;
  top: 12%;
  height: 88%;
  overflow-y: scroll;
  scrollbar-width: none;  /* Firefox */
  -ms-overflow-style: none;  /* IE 10+ */
}
.students::-webkit-scrollbar {
  display: none;  /* Chrome、Safari */
}
.std {
  width: 100%;
  height: 14vh;
  border-bottom: 2.5px solid #e1e7ec;
  display: flex;
  align-items: center;
  cursor: default;
  transition: all 0.3s ease;
}
.std:hover {
  background-color: #e1e7ec;
}
.avator {
  width: 5vw;
  height: 5vw;
  display: flex;
  align-items: center;
  overflow: hidden;
  border-radius: 50%;
  margin-left: 1.7vw;
}
.itd {
  height: 67%;
  flex: 1;
  margin-left: 0.82vw;
  display: flex;
  flex-direction: column;
}
.stdname {
  width: 100%;
  height: 50%;
  font-family: Blueaka;
  font-size: 1.6vw;
  line-height: 2.4vw;
  color: #000;
}
.stdtag {
  width: 100%;
  height: 50%;
  font-family: Blueaka;
  font-size: 1.3vw;
  line-height: 2vw;
  color: #87929e;
}


.fbox {
  position: absolute;
  left: 2%;
  width: 96%;
  top: 13.8%;
  height: 63%;
  background-color: #fff;
  border-radius: 0.6vw;
  box-shadow: 0px 0px 5px rgba(0,0,0,0.2);
  user-select: none;
  display: flex;
  flex-direction: column;
}
.sort_t {
  width: 100%;
  height: 20%;
  border-bottom: 2px solid #e1e7ec;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: Blueaka;
  font-size: 1.5vw;
  padding: 0 3.5%;
}
.close {
  width: 4%;
  transition: all 0.3s ease;
  cursor: pointer;
}
.close:hover {
  transform: rotate(90deg);
}
.sort_box {
  width: 100%;
  height: 22%;
  border-bottom: 2px solid #e1e7ec;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 3%;
}
.sort_child {
  width: 49%;
  height: 65%;
  border-radius: 0.5vw;
  border: 2px solid #e7ebec;
  font-family: Blueaka;
  font-size: 1.3vw;
  color: #87929e;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
}
.sort_active {
  background-color: #fc96ab;
  color: #fff;
}
.filter_t {
  width: 100%;
  height: 15%;
  border-bottom: 2px solid #e1e7ec;
  display: flex;
  justify-content: start;
  align-items: center;
  font-family: Blueaka;
  font-size: 1.5vw;
  padding: 0 3.5%;
}

.okbtn {
  flex: 1;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
.okbtn div {
  width: 94%;
  height: 64%;
  border: 2px solid #e7ebec;
  border-radius: 0.5vw;
  display: flex;
  justify-content: center;
  align-items: center;
  font-family: Blueaka;
  font-size: 1.2vw;
  box-shadow: -1px 2px 5px rgba(0,0,0,0.2);
  cursor: pointer;
}
</style>