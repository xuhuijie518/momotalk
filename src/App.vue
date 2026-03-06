<script setup>
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { ref, watch, computed, onMounted, provide } from 'vue';
import CharacterList from './views/CharacterList.vue';
const routes = ['about', 'chat'];
const route = useRoute();
const selectedIndex = ref(routes.indexOf(route.name));
const selectNav = (index) => { 
  selectedIndex.value = index;
};
const router = useRouter();
const gotoView = () => {
  router.push({ name: routes[selectedIndex.value] });
};
watch(
  () => route.name,
  (newName) => {
    selectedIndex.value = routes.indexOf(newName);
  }
);

const selectedId = ref('')
provide('selectedId', selectedId)
</script>

<template>
  <div class="wrapper">
    <div class="bg"></div>
    <div class="momotalk">
      <div class="screen">
        <div class="header">
          <div class="hleft">
            <div class="hlogo">
              <img src="/src/assets/logo.png" />
            </div>
            <div class="htitle">MomoTalk</div>
            <div class="htip">?</div>
          </div>
          <div class="hclose">
            <img src="/src/assets/x.png" />
          </div>
        </div>
        <div class="side">
          <div class="stop">
            <div class="info" :class="{ 'info_active': selectedIndex === 0, 'no-click': selectedIndex === 0 }" @click="selectNav(0);gotoView();">
              <img src="/src/assets/info.svg"/>
            </div>
            <div class="info" :class="{ 'info_active': selectedIndex === 1, 'no-click': selectedIndex === 1 }" @click="selectNav(1);gotoView();">
              <img src="/src/assets/message.svg"/>
            </div>
          </div>
          <div class="sbottom"></div>
        </div>
        <div class="content">
          <div class="character_list">
            <CharacterList/>
          </div>
          <div class="show_view">
            <RouterView />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@font-face {  
  font-family: 'Font_Cu'; 
  src: url('/src/assets/FZLanTYJW_Cu.TTF') format('truetype');
}
@font-face {  
  font-family: 'Font_Xi'; 
  src: url('/src/assets/FZLanTYJW_Xi.TTF') format('truetype');
}
@font-face {
  font-family: 'Blueaka';
  src: url('/src/assets/Blueaka.woff2') format('woff2');
  font-display: swap;
}
@font-face {
  font-family: 'title';
  src: url('/src/assets/title.woff2') format('woff2');
  font-display: swap;
}
img {
  width: 100%;
  height: auto;
}
.wrapper {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
.bg {
  position: absolute;
  width: 100%;
  height: 100%;
  background-image: url('/src/assets/bg.jpg');
  filter: blur(5px) brightness(60%);
  transform: scale(1.1);
  background-size: cover;
  z-index: 1;
}
.momotalk {
  position: absolute;
  width: 100%;
  height: 100%;
  z-index: 2;
  display: flex;
  justify-content: center;
  align-items: center;
}
.screen {
  width: 80vw;
  height: 80vh;
  background-color: #fff;
  border-radius: 0.6vw;
  overflow: hidden;
  position: relative;
}
.header {
  position: absolute;
  width: 100%;
  height: 10%;
  background-color: #fc96ab;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.hleft {
  display: flex;
  align-items: center;
}
.hlogo {
  margin-left: 1.6vw;
  margin-top: 0.2vw;
  width: 2.2vw;
}
.htitle {
  margin-left: 0.5vw;
  font-size: 2.2vw;
  font-weight: 800;
  color: #fff;
  font-family: title;
  cursor: default;
}
.htip {
  margin-left: 0.6vw;
  width: 1.7vw;
  height: 1.7vw;
  background-color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 1.4vw;
  font-weight: 500;
  color: #fc96ab;
  border-radius: 0.3vw;
  cursor: pointer;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
.hclose {
  margin-right: 1vw;
  width: 1.8vw;
  cursor: pointer;
  transition: all 0.3s ease;
}
.hclose:hover {
  transform: rotate(90deg);
}

.side {
  position: absolute;
  top: 10%;
  width: 5vw;
  height: 90%;
  background-color: #4b5a6f;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.stop {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.info {
  width: 5vw;
  height: 5vw;
  display: flex;
  justify-content: center;
  align-items: center;
  opacity: 0.6;
  transition: all 0.3s ease;
  cursor: pointer;
}
.info_active {
  background-color: #68788f;
  opacity: 1;
}
.info:hover {
  background-color: #68788f;
  opacity: 1;
}
.info img {
  width: 40%;
}

.content {
  position: absolute;
  top: 10%;
  left: 5vw;
  width: 75vw;
  height: 90%;
  background-color: #ffffff;
  display: flex;
}
.character_list, .show_view {
  width: 50%;
  height: 100%;
}

.no-click {  
  pointer-events: none;  
}
</style>
