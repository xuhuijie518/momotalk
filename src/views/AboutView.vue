<script setup>
import { ref, onMounted, inject, watch, computed } from 'vue'
import request from '@/request';
import { ElMessage } from 'element-plus'

const selectedId = inject('selectedId');
let student_info = ref([]);
let filteredList = ref([]);
const getStudentlist = async () => {
  try {
    const response = await request.get(`/v1/data/students/${selectedId.value}`)
    console.log(response)
    const result = response.data;
    if (result.code == 2000) {
      const data = result.data;
      student_info.value = data;
      filteredList.value = student_info.value.skin_list.filter(item => item.id !== selectedId.value);
    } else {
        ElMessage.error('未知异常，请联系管理员');
        student_info.value = [];
    }
  } catch (error) {
    ElMessage.error('未知异常，请联系管理员');
    console.error('Error fetching data:', error);
    student_info.value = [];
  }
};

onMounted(()=> {
  if (selectedId.value) {
    getStudentlist();
  }
})

watch(
  selectedId,
  (newVal) => {
    getStudentlist()
  },
)

const formatBirthday = (birthday) => {
  if (!birthday) return ''
  const [month, day] = birthday.split('-').map(str => Number(str))
  return `${month}月${day}日`
}
</script>

<template>
  <div class="about">
    <div class="stdabout" v-if="selectedId">
      <div class="stdavatar">
        <img :src="student_info.avatar"/>
      </div>
      <div class="stdname">
        {{ student_info.given_name }}<span v-if="student_info.skin">（{{ student_info.skin }}）</span>
      </div>
      <div class="stdsign">
        {{ student_info.momo_talk_signature }}
      </div>
      <div class="stdbirth">
        <img src="/src/assets/cake.png"/>
        <span v-if="student_info.birthday">{{ formatBirthday(student_info.birthday) }}</span>
        <span v-else>未知</span>
      </div>
      <div class="stdother">
        <div class="otitle">相关学生</div>
        <div class="ocon" v-if="filteredList.length > 0">
          <div class="oav" v-for="(item, index) in filteredList" :key="index" @click="selectstd(item.id)">
            <img :src="item.avatar"/>
          </div>
        </div>
        <div class="ocon2" v-else>
          暂无相关学生
        </div>
      </div>
    </div>
    <div class="default" v-else>请选择学生</div>
  </div>
</template>

<style scoped>
img {
  width: 100%;
  height: auto;
}
.about {
  width: 100%;
  height: 100%;
  position: relative;
}
.default {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 1.4vw;
  font-family: Blueaka;
  color: #87929e;
}
.stdabout {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.stdavatar {
  width: 9.5vw;
  height: 9.5vw;
  display: flex;
  align-items: center;
  overflow: hidden;
  border-radius: 50%;
  margin-top: 7%;
}
.stdname {
  font-family: Blueaka;
  font-size: 1.4vw;
  margin-top: 1%;
  color: #2a323e;
}
.stdsign {
  width: 80%;
  font-family: Blueaka;
  font-size: 1.55vw;
  margin-top: 1%;
  color: #87929e;
  text-align: center;
}
.stdbirth {
  padding: 0 1vw;
  height: 2.6vw;
  border: 2px solid #c2cfd6;
  border-radius: 10vw;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: Blueaka;
  font-size: 1.3vw;
  color: #5f7c8c;
  margin-top: 1%;
}
.stdbirth img {
  width: 1.6vw;
}
.stdother {
  width: 86%;
  height: 9.7vw;
  border-radius: 0.5vw;
  border: 2px solid #c2cfd6;
  margin-top: 5%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.otitle {
  width: 100%;
  height: 25%;
  background-color: #daedfc;
  color: #5787b0;
  font-family: Blueaka;
  font-size: 1.3vw;
  display: flex;
  justify-content: center;
  align-items: center;
}
.ocon {
  width: 100%;
  height: 75%;
  display: flex;
  align-items: center;
}
.oav {
  width: 6vw;
  height: 6vw;
  display: flex;
  align-items: center;
  overflow: hidden;
  border-radius: 50%;
  margin-left: 0.7vw;
  cursor: pointer;
}
.ocon2 {
  width: 100%;
  height: 75%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #87929e;
  font-family: Blueaka;
  font-size: 1.3vw;
}
</style>
