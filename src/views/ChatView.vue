<script setup>
import { ref, inject, computed, onMounted, watch, onBeforeUnmount, nextTick  } from 'vue'
import request from '@/request';
import { ElMessage } from 'element-plus'
import { Plus, Delete, Close, SortDown, ArrowLeftBold, ArrowRightBold } from '@element-plus/icons-vue'
import localforage from "localforage";
import domtoimage from 'dom-to-image-more'
import jsPDF from 'jspdf'

const selectedId = inject('selectedId');
let student = ref([]);
const getStudentlist = async () => {
  try {
    const response = await request.get(`/v1/data/students/${selectedId.value}`)
    console.log(response)
    const result = response.data;
    if (result.code == 2000) {
      const data = result.data;
      student.value = data;
      roles.value.push({ role: 'student', avatar: data.avatar, name: data.given_name, skin: data.skin, id: data.id, ifNet: true});
    } else {
        ElMessage.error('未知异常，请联系管理员');
        student.value = [];
    }
  } catch (error) {
    ElMessage.error('未知异常，请联系管理员');
    console.error('Error fetching data:', error);
    student.value = [];
  }
};
watch(
  selectedId,
  (newVal) => {
    getStudentlist()
  }
)

let roles = ref([]);
watch(
  roles,
  (newVal) => {
    try {
      localforage.setItem('roles', JSON.stringify(newVal))
    } catch (err) {
      console.error('保存失败:', err);
      ElMessage.error('图片太大，无法保存！');
    }
  },
  { deep: true } // 深度监听数组内部变化
)
const delrole = (id) => {
  roles.value = roles.value.filter(item => item.id !== id)
};

const inputRef = ref(null);
// 聚焦函数
const focusInput = () => {
  nextTick(() => {
    inputRef.value.focus()
  })
}
let placeholder =ref('请输入')
let selectedrole = ref('');
const selectrole = (item) => {
  ifchafen.value = false;
  selectedrole.value = item;
  if(item.role === 'reply') {
    placeholder.value = '多选通过回车换行区分不同选项';
  } else {
    placeholder.value = '请输入';
  }
};
const inputText = ref('');
let newMessage = ref('');
// 发送消息
const sendmessage = () => {
  if(!selectedrole.value || !inputText.value) {
    console.log('请选择角色或输入消息')
    return;
  }
  if (selectedrole.value.role === 'reply') {
    const textArray = inputText.value
      .split('\n')
      .map(line => line.trim())
      .filter(line => line !== '');
    newMessage.value = {
      ...selectedrole.value,
      text: textArray,
      time: Date.now()
    };
  } else {
    newMessage.value = {
      ...selectedrole.value,
      text: String(inputText.value),
      time: Date.now()
    }
  }
  if (ifInsert.value) {
    messages.value.splice(insertIndex.value + 1, 0, newMessage.value);
    ifInsert.value = false;
  } else {
    messages.value.push(newMessage.value);
    nextTick(scrollToBottom);
  }
  inputText.value = '';
};
const openemoji = () => {
  if(selectedrole.value) {
    if(selectedrole.value.role === 'sensei' || selectedrole.value.role === 'student') {
      ifchafen.value = false;
      ifEmoji.value = !ifEmoji.value
    }
  }
}
const openchafen = () => {
  ifEmoji.value = false;
  currentPage2.value = 0;
  selectedIndex.value = 0;
  ifchafen.value = !ifchafen.value
}
watch(
  selectedrole,
  (newVal) => {
    if(newVal.role !== 'sensei' && newVal.role !== 'student') {
      ifEmoji.value = false;
    }
  },
  { deep: true } // 深度监听数组内部变化
)
const sendemoji = (img) => {
  if (selectedrole.value.role === 'sensei' || selectedrole.value.role === 'student') {
    newMessage.value = {
      ...selectedrole.value,
      emoji: img,
      time: Date.now()
    }
  }
  if (ifInsert.value) {
    messages.value.splice(insertIndex.value + 1, 0, newMessage.value);
    ifInsert.value = false;
  } else {
    messages.value.push(newMessage.value);
    nextTick(scrollToBottom);
  }
  ifEmoji.value = false;
  ifchafen.value = false;
};
const sendphoto = (img) => {
  if (selectedrole.value.role === 'sensei' || selectedrole.value.role === 'student') {
    newMessage.value = {
      ...selectedrole.value,
      photo: img,
      time: Date.now()
    }
  }
  if (ifInsert.value) {
    messages.value.splice(insertIndex.value + 1, 0, newMessage.value);
    ifInsert.value = false;
  } else {
    messages.value.push(newMessage.value);
    nextTick(scrollToBottom);
  }
};
const chatarea = ref('');
const scrollToBottom = () => {
  const el = chatarea.value
  if (el) {
    el.scrollTo({
      top: el.scrollHeight,
      behavior: 'smooth'
    })
  }
}
const delmessage = (time) => {
  messages.value = messages.value.filter(item => item.time !== time)
};
let ifInsert = ref(false);
let insertIndex = ref('');
const insertmessage = (index) => {
  focusInput();
  insertIndex.value = Number(index);
  ifInsert.value = true;
};
const canceldelmessage = () => {
  insertIndex.value = '';
  ifInsert.value = false;
}
const messages = ref([]);
watch(
  messages,
  (newVal) => {
    try {
      localforage.setItem('messages', JSON.stringify(newVal))
    } catch (err) {
      console.error('保存失败:', err);
      ElMessage.error('消息太多无法保存！');
    }
  },
  { deep: true } // 深度监听数组内部变化
)
const updateText = (event, index) => {
  messages.value[index].text = event.target.innerText
}
const updateText2 = (event, messageIndex, subIndex) => {
  messages.value[messageIndex].text[subIndex] = event.target.innerText
}

const toolarea = ref(null);
onMounted(async() => {
  const el = toolarea.value
  if (!el) return
  const handleWheel = (e) => {
    // 阻止页面整体滚动
    e.preventDefault()
    // 将垂直滚动转为水平滚动
    el.scrollLeft += e.deltaY
  }
  el.addEventListener('wheel', handleWheel, { passive: false })
  onBeforeUnmount(() => {
    el.removeEventListener('wheel', handleWheel)
  })

  // 从 localforage 读取
  const stored = await localforage.getItem('roles')
  if (stored) {
    try {
      roles.value = JSON.parse(stored)
    } catch (e) {
      console.error('解析 localforage 中 roles 失败:', e)
      roles.value = defaultRoles
    }
  } else {
    roles.value = defaultRoles
  }

  const storedmessage = await localforage.getItem('messages')
  if (storedmessage) {
    try {
      messages.value = JSON.parse(storedmessage)
    } catch (e) {
      console.error('解析 localforage 中 messages 失败:', e)
      messages.value = []
    }
  } else {
    messages.value = []
  }

  nextTick(scrollToBottom);
  getemojiList();
});

const images = import.meta.glob('@/assets/*.png', { eager: true });
const imageMap = Object.keys(images).reduce((acc, path) => {
    const key = path.split('/').pop().replace('.png', '');
    acc[key] = images[path].default;
    return acc;
}, {});
const defaultRoles = [
  { id:'sensei', role: 'sensei', avatar: imageMap['sensei'], tip: 'sensei' },
  { id:'bonds', role: 'bonds', avatar: imageMap['jiban'], tip: '羁绊事件' },
  { id:'reply', role: 'reply', avatar: imageMap['huifu'], tip: '回复选项' },
  { id:'narration', role: 'narration', avatar: imageMap['pangbai'], tip: '旁白' },
]

let ifAdd = ref(false);
const addSelf = () => {
  ifEmoji.value = false;
  ifAdd.value = !ifAdd.value;
}
let addinput = ref('');
const fileList = ref([]);
let ifimgwarn2 = ref(false);
const addroles = async () => {
  if(!addinput.value || fileList.value.length == 0) {
    ifimgwarn2.value = true;
    setTimeout(() => {
      ifimgwarn2.value = false
    }, 2000);
    return;
  } else {
    const newRole = {
      id: Date.now() + Math.random().toString(36).substring(2, 9),
      role: 'student',
      name: addinput.value,
      avatar: fileList.value[0].url
    };
    roles.value.push(newRole);
    ifAdd.value = false;
    fileList.value = [];
    addinput.value = '';
  }
}
const acceptFileTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
/** 上传前拦截，读取文件内容为Base64并存储 */
const handleBeforeUpload = (uploadFile) => {
  const file = uploadFile.raw;
  if (!file) return;

  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => {
    const base64 = reader.result;
    fileList.value = [{ name: file.name, url: base64 }];
  };
};
/* 删除文件 */
const handleRemove = () => {
  fileList.value = [];
}
let ifimgwarn = ref(false);
const handleExceed = () => {
  ifimgwarn.value = true;
  setTimeout(() => {
    ifimgwarn.value = false
  }, 2000);
}

const fileInput = ref(null)
const handleClickUpload = () => {
  if(selectedrole.value) {
    if(selectedrole.value.role === 'sensei' || selectedrole.value.role === 'student') {
      fileInput.value.click();
    }
  }
}
const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => {
    const base64 = reader.result
    sendphoto(base64);
  }
}

let ifEmoji = ref(false);
let emojiList = ref([]);
const getemojiList = async () => {
  try {
    const response = await request.get('/v1/galleries/16')
    console.log(response)
    const result = response.data;
    if (result.code == 2000) {
      const data = result.data.categorys[0].images;
      emojiList.value = data;
    } else {
        ElMessage.error('未知异常，请联系管理员');
        emojiList.value = [];
    }
  } catch (error) {
    ElMessage.error('未知异常，请联系管理员');
    console.error('Error fetching data:', error);
    emojiList.value = [];
  }
};
const currentPage = ref(0);
const totalPages = computed(() => {
  return Math.ceil(emojiList.value.length / 8);
});
const currentImages = computed(() => {
  const start = currentPage.value * 8; // 从前往后分页
  return emojiList.value.slice(start, start + 8);
});
const nextPage = () => {
  if (currentPage.value < totalPages.value - 1) {
    currentPage.value++;
  }
};
const prevPage = () => {
  if (currentPage.value > 0) {
    currentPage.value--;
  }
};

let ifchafen = ref(false);
let studentemoji = ref([]);
const getStudentEmoji = async (role) => {
  if (role.ifNet) {
    openchafen();
    try {
      const response = await request.get(`/v1/data/students/${role.id}`)
      console.log(response)
      const result = response.data;
      if (result.code == 2000) {
        const data = result.data;
        studentemoji.value = data.gallery.filter(item => item.title.includes('差分'));
      } else {
          ElMessage.error('未知异常，请联系管理员');
          studentemoji.value = [];
      }
    } catch (error) {
      ElMessage.error('未知异常，请联系管理员');
      console.error('Error fetching data:', error);
      studentemoji.value = [];
    }
  } else {
    return;
  }
};
let selectedIndex = ref(0);
const selectIndex = (index) => {
  currentPage2.value = 0;
  selectedIndex.value = index;
}
const currentPage2 = ref(0);
const totalPages2 = computed(() => {
  return Math.ceil(studentemoji.value[selectedIndex.value].images.length / 8);
});
const currentChafen = computed(() => {
  const start = currentPage2.value * 8; // 从前往后分页
  return studentemoji.value[selectedIndex.value].images.slice(start, start + 8);
});
const nextPage2 = () => {
  if (currentPage2.value < totalPages2.value - 1) {
    currentPage2.value++;
  }
};
const prevPage2 = () => {
  if (currentPage2.value > 0) {
    currentPage2.value--;
  }
};


// 导出图片
const chatbox = ref(null)
const exportAsImage = async () => {
  await nextTick()
  const el = chatbox.value
  if (!el) return
  try {
    const dataUrl = await domtoimage.toPng(el, {
      quality: 1,
      bgcolor: '#ffffff',
      width: el.scrollWidth,
      height: el.scrollHeight,
      style: {
        transform: 'scale(1)',
        transformOrigin: 'top left',
      },
    })

    // 下载为图片
    const link = document.createElement('a')
    link.download = 'chat.png'
    link.href = dataUrl
    link.click()
  } catch (err) {
    console.error('导出图片失败:', err)
    alert('导出图片失败，请查看控制台错误信息')
  }
}
</script>

<template>
  <div class="chat">
    <div class="chatarea" ref="chatarea">
      <div class="chatbox" ref="chatbox">
        <div class="chatrole" v-for="(item, index) in messages" :key="item.id">
          <div class="rolevary" v-if="item.role == 'student' && (index === 0 || item.id !== messages[index-1].id)">
            <div class="chatavatar">
              <img :src="item.avatar"/>
            </div>
            <div class="chatright">
              <div class="charname">{{ item.name }}<span v-if="item.skin">（{{ item.skin }}）</span></div>
              <div class="chartalk">
                <div class="bubblebox">
                  <div v-if="item.emoji" class="emojibubble">
                    <div class="emojiimgbox">
                      <img :src="item.emoji"/>
                    </div>
                  </div>
                  <div v-else-if="item.photo" class="photobubble">
                    <img :src="item.photo" style="max-width: 100%;"/>
                  </div>
                  <div
                    class="bubble"
                    contenteditable="true"
                    @input="updateText($event, index)"
                    v-else
                  >
                    {{ item.text }}
                  </div>
                  <div class="bubtool">
                    <div @click="delmessage(item.time)"><el-icon><Close /></el-icon></div>
                    <div @click="insertmessage(index)"><el-icon><SortDown /></el-icon></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="rolevary" v-if="item.role == 'student' && (index > 0 && item.id === messages[index - 1].id)">
            <div class="chatright" style="margin-left: 15.5%;">
              <div class="chartalk">
                <div class="bubblebox">
                  <div v-if="item.emoji" class="emojibubble">
                    <div class="emojiimgbox">
                      <img :src="item.emoji"/>
                    </div>
                  </div>
                  <div v-else-if="item.photo" class="photobubble">
                    <img :src="item.photo" style="max-width: 100%;"/>
                  </div>
                  <div
                    v-else
                    class="bubble2"
                    contenteditable="true"
                    @input="updateText($event, index)"
                  >
                    {{ item.text }}
                  </div>
                  <div class="bubtool">
                    <div @click="delmessage(item.time)"><el-icon><Close /></el-icon></div>
                    <div @click="insertmessage(index)"><el-icon><SortDown /></el-icon></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="rolevary2" v-if="item.role == 'sensei' && (index === 0 || item.id !== messages[index-1].id)">
            <div class="chatright2">
              <div class="chartalk2">
                <div class="bubblebox2">
                  <div v-if="item.emoji" class="emojibubble">
                    <div class="emojiimgbox">
                      <img :src="item.emoji"/>
                    </div>
                  </div>
                  <div v-else-if="item.photo" class="photobubble">
                    <img :src="item.photo" style="max-width: 100%;"/>
                  </div>
                  <div
                    v-else
                    class="bubble3"
                    contenteditable="true"
                    @input="updateText($event, index)"
                  >
                    {{ item.text }}
                  </div>
                  <div class="bubtool2">
                    <div @click="delmessage(item.time)"><el-icon><Close /></el-icon></div>
                    <div @click="insertmessage(index)"><el-icon><SortDown /></el-icon></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="rolevary2" v-if="item.role == 'sensei' && (index > 0 && item.id === messages[index - 1].id)">
            <div class="chatright2" style="margin-left: 15.5%;">
              <div class="chartalk2">
                <div class="bubblebox2">
                  <div v-if="item.emoji" class="emojibubble">
                    <div class="emojiimgbox">
                      <img :src="item.emoji"/>
                    </div>
                  </div>
                  <div v-else-if="item.photo" class="photobubble">
                    <img :src="item.photo" style="max-width: 100%;"/>
                  </div>
                  <div
                    v-else
                    class="bubble4"
                    contenteditable="true"
                    @input="updateText($event, index)"
                  >
                    {{ item.text }}
                  </div>
                  <div class="bubtool2">
                    <div @click="delmessage(item.time)"><el-icon><Close /></el-icon></div>
                    <div @click="insertmessage(index)"><el-icon><SortDown /></el-icon></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="rolevary3" v-if="item.role == 'bonds'">
            <div class="story">
              <div class="story_title">
                <span></span>
                羁绊剧情
              </div>
              <div
                class="story_btn"
                contenteditable="true"
                @input="updateText($event, index)"
              >
                {{ item.text }}
              </div>
              <div class="bubtool2" style="left: -2vw;">
                <div @click="delmessage(item.time)"><el-icon><Close /></el-icon></div>
                <div @click="insertmessage(index)"><el-icon><SortDown /></el-icon></div>
              </div>
            </div>
          </div>

          <div class="rolevary3" v-if="item.role == 'reply'">
            <div class="reply">
              <div class="reply_title">
                <span></span>
                回复
              </div>
              <div
                class="reply_btn"
                contenteditable="true"
                @input="updateText2($event, index, subIndex)"
                v-for="(tt, subIndex) in item.text"
                :key="subIndex"
              >
                {{ tt }}
              </div>
              <div class="bubtool2" style="left: -2vw;">
                <div @click="delmessage(item.time)"><el-icon><Close /></el-icon></div>
                <div @click="insertmessage(index)"><el-icon><SortDown /></el-icon></div>
              </div>
            </div>
          </div>

          <div class="rolevary3" v-if="item.role == 'narration'">
            <div class="narration">
                <div
                  class="narration_btn"
                  contenteditable="true"
                  @input="updateText($event, index)"
                >
                  {{ item.text }}
                </div>
                <div class="bubtool2" style="left: -2vw;">
                  <div @click="delmessage(item.time)"><el-icon><Close /></el-icon></div>
                  <div @click="insertmessage(index)"><el-icon><SortDown /></el-icon></div>
                </div>
            </div>
          </div>

          <div class="insertline" v-if="index === insertIndex && ifInsert">
            <span>此处插入</span>
            <div @click="canceldelmessage()"><el-icon><Close /></el-icon></div>
          </div>
        </div>
      </div>
    </div>
    <div class="inputarea">
      <div class="toolarea" ref="toolarea">
        <div class="tool">
          <div class="rolearea" v-for="(item, index) in roles" :key="index">
            <el-tooltip
              effect="customized"
              :content="item.tip"
              placement="top"
            >
              <div class="icon" v-if="item.role != 'student'" @click="selectrole(item)">
                <div class="simg">
                  <img :src="item.avatar"/>
                </div>
              </div>
            </el-tooltip>
            <div class="icon" v-if="item.role == 'student'" @click="selectrole(item)">
              <div class="simg">
                <img :src="item.avatar"/>
              </div>
              <div class="del" @click.stop="delrole(item.id)"></div>
            </div>
          </div>
          <div class="rolearea" style="margin-right: 0.5vw">
            <el-tooltip
              effect="customized"
              content="自定义角色"
              placement="top"
            >
              <div class="icon" @click="addSelf()">
                <div class="simg">
                  <img src="/src/assets/plus.png"/>
                </div>
              </div>
            </el-tooltip>
          </div>
        </div>
      </div>
      <div class="input">
        <div class="role" @click="getStudentEmoji(selectedrole)" :style="{ cursor: selectedrole.ifNet? 'pointer' : 'default' }">
          <img :src="selectedrole.avatar"/>
        </div>
        <div class="inputa">
          <textarea
            ref="inputRef"
            v-model="inputText"
            rows="1"
            :placeholder="placeholder"
            class="textarea"
          ></textarea>
        </div>
        <div class="photo" @click="handleClickUpload"></div>
        <input
          ref="fileInput"
          type="file"
          :accept="acceptFileTypes"
          style="display: none"
          @change="handleFileChange"
        />
        <div class="emoji" @click="openemoji()">
        </div>
        <div class="send" @click="sendmessage()"></div>
      </div>
    </div>

    <transition name="fade">
      <div class="addrolebg" v-if="ifAdd" @click="addSelf">
        <div class="addrole" @click.stop>
          <div class="addtitle">
            <span>自定义角色</span>
            <div class="close" @click="addSelf">
              <img src="/src/assets/close.png" />
            </div>
          </div>
          <div class="addcon">
            <div class="addconc">
              名称：
              <el-input
                v-model="addinput"
                style="width: 70%"
                placeholder="输入名称"
                @input="onSearch"
              >
              </el-input>
            </div>
            <div class="addconc" style="align-items: start;">
              头像：
              <el-upload
								v-model:file-list="fileList"
								list-type="picture-card"
                :on-change="handleBeforeUpload"
								:on-remove="handleRemove"
								:on-exceed="handleExceed"
								:limit="1"
                :auto-upload="false"
								:accept="acceptFileTypes"
							>
                <el-icon class="upload-icon"><Plus /></el-icon>

                <template #file="{ file }">
                  <div class="image-item">
                    <img
                      class="image-thumb"
                      :src="file.url"
                    />
                    <div class="delete-btn" @click.stop="handleRemove()">
                      <el-icon><Delete /></el-icon>
                    </div>
                  </div>
                </template>
							</el-upload>
            </div>
            <transition name="fade">
              <div class="imgwarn" v-if="ifimgwarn">
                最多只能上传1张图片!
              </div>
            </transition>
            <transition name="fade">
              <div class="imgwarn" v-if="ifimgwarn2">
                名称和头像不能为空！
              </div>
            </transition>
            <div class="addbtn" @click="addroles()">OK</div>
          </div>
        </div>
      </div>
    </transition>

    <transition name="fade">
      <div class="emojibox" v-if="ifEmoji">
        <div class="emojititle">
          <span>表情</span>
          <div class="close" @click="ifEmoji = false">
            <img src="/src/assets/close.png" />
          </div>
        </div>
        <div class="emojicon">
          <div v-for="(item, index) in currentImages" :key="index" @click="sendemoji(item.image)">
            <img :src="item.image" loading="lazy"/>
          </div>
        </div>
        <div class="emojibtn">
          <div @click="prevPage"><el-icon><ArrowLeftBold /></el-icon></div>
          <div @click="nextPage"><el-icon><ArrowRightBold /></el-icon></div>
        </div>
      </div>
    </transition>

    <transition name="fade">
      <div class="emojibox" v-if="ifchafen">
        <div class="emojititle">
          <span>差分表情</span>
          <div class="close" @click="ifchafen = false">
            <img src="/src/assets/close.png" />
          </div>
        </div>
        <div class="emojiselect">
          <div v-for="(item, index) in studentemoji" :key="index">
            <div class="emojiselectchild">
              <span v-if="index != 0">&bull;</span>
              <div @click="selectIndex(index)" :style="{color: selectedIndex === index ? '#000' : '#a8a8a8'}">{{ item.title }}</div>
            </div>
          </div>
        </div>
        <div class="emojicon">
          <div v-for="(item, index) in currentChafen" :key="index" @click="sendemoji(item)">
            <img :src="item" loading="lazy"/>
          </div>
        </div>
        <div class="emojibtn">
          <div @click="prevPage2"><el-icon><ArrowLeftBold /></el-icon></div>
          <div @click="nextPage2"><el-icon><ArrowRightBold /></el-icon></div>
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
.chat {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  position: relative;
}
.chatarea {
  width: 100%;
  height: 75%;
  position: relative;
  overflow-y: auto;
  overflow-x: hidden;
  scroll-behavior: smooth;
}
.chatarea::-webkit-scrollbar {
  display: none; /* Chrome、Safari */
}
.chatarea {
  -ms-overflow-style: none; /* IE、Edge */
  scrollbar-width: none; /* Firefox */
}
.chatbox {
  position: absolute;
  width: 100%;
  display: flex;
  flex-direction: column;
  padding-top: 1vw;
}
.inputarea {
  width: 100%;
  height: 25%;
  border-top: 2.5px solid #e1e7ec;
  display: flex;
  flex-direction: column;
}
.toolarea {
  width: 100%;
  height: 45%;
  border-bottom: 0.5px solid #e0e2e4;
  position: relative;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-behavior: smooth;
}
.toolarea::-webkit-scrollbar {
  display: none; /* Chrome、Safari */
}
.toolarea {
  -ms-overflow-style: none; /* IE、Edge */
  scrollbar-width: none; /* Firefox */
}
.tool {
  position: absolute;
  height: 100%;
  display: flex;
  align-items: center;
}
.rolearea {
  height: 85%;
  margin-left: 0.5vw;
}
.icon {
  padding: 0 0.8vw;
  height: 100%;
  border-radius: 0.5vw;
  border:1px solid #bdbdbd;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
}
.icon:hover {
  background-color: #f0f0f0;
}
.simg {
  height: 80%;
  aspect-ratio: 1 / 1;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  border-radius: 50%;
}
.del {
  margin-left: 0.5vw;
  width: 1.3vw;
  aspect-ratio: 1 / 1;
  cursor: pointer;
  -webkit-mask: url('/src/assets/del.png') no-repeat center;
  mask: url('/src/assets/del.png') no-repeat center;
  -webkit-mask-size: contain;
  mask-size: contain;
  background-color: #bdbdbd;
  transition: all 0.3s ease;
}
.del:hover {
  background-color: #8a8989;
}

.input {
  width: 100%;
  height: 55%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.role {
  height: 60%;
  aspect-ratio: 1 / 1;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  border-radius: 50%;
  margin-left: 0.7vw;
  border:0.5px solid #bdbdbd;
}
.inputa {
  width: 62%;
  height: 100%;
  display: flex;
  align-items: center;
}
.textarea {
  width: 100%;
  border-radius: 10vw;
  border: 2px solid #dce5ec;
  font-size: 1.2vw;
  font-family: Blueaka;
  color: #000000;
  padding: 0 1vw;
  resize: none;
  overflow: auto;
  transition: all 0.3s ease;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE、Edge */
}
.textarea::-webkit-scrollbar {
  display: none; /* Chrome、Safari */
}
.textarea::placeholder { color: #a8abb2; }
.textarea:focus {
  border-color: #409eff;
  outline: none;
}

.photo {
  width: 7%;
  height: 90%;
  cursor: pointer;
  -webkit-mask: url('/src/assets/photo.png') no-repeat center;
  mask: url('/src/assets/photo.png') no-repeat center;
  -webkit-mask-size: contain;
  mask-size: contain;
  background-color: #bdbdbd;
  transition: all 0.3s ease;
}
.emoji {
  width: 6%;
  height: 90%;
  cursor: pointer;
  -webkit-mask: url('/src/assets/emoji.png') no-repeat center;
  mask: url('/src/assets/emoji.png') no-repeat center;
  -webkit-mask-size: contain;
  mask-size: contain;
  background-color: #bdbdbd;
  transition: all 0.3s ease;
  position: relative;
}
.send {
  width: 5.5%;
  height: 90%;
  -webkit-mask: url('/src/assets/send.png') no-repeat center;
  mask: url('/src/assets/send.png') no-repeat center;
  -webkit-mask-size: contain;
  mask-size: contain;
  background-color: #bdbdbd;
  margin-right: 0.7vw;
  cursor: pointer;
  transition: all 0.3s ease;
}
.photo:hover, .emoji:hover, .send:hover {
  background-color: #409eff;
}

.addrolebg {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(201, 201, 201, 0.7);;
}
.addrole {
  position: absolute;
  left: 10%;
  top: 15%;
  width: 80%;
  height: 55%;
  background-color: #fff;
  border-radius: 0.5vw;
  overflow: hidden;
  box-shadow: 0px 0px 10px rgba(0,0,0,0.2);
  z-index: 2;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.fade-enter-to,
.fade-leave-from {
  opacity: 1;
}
.addtitle {
  position: absolute;
  width: 100%;
  height: 20%;
  font-size: 1.3vw;
  font-family: Blueaka;
  color: #000000;
  user-select: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 1vw;
}
.close {
  width: 5%;
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  align-items: center;
}
.close:hover {
  transform: rotate(90deg);
}
.addcon {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 80%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-family: Blueaka;
  font-size: 1.3vw;
}
.addconc {
  width: 100%;
  display: flex;
  justify-content: start;
  align-items: center;
  padding-left: 13%;
  margin-bottom: 2%;
}
.imgwarn {
  position: absolute;
  top: 3%;
  padding: 0.1vw 0.5vw;
  font-size: 0.9vw;
  border-radius: 0.5vw;
  color: #ffffff;
  background-color: #ffca1c;
}
.addbtn {
  width: 75%;
  padding: 0.3vw 0;
  border: 2px solid #e7ebec;
  border-radius: 0.5vw;
  box-shadow: -1px 1px 5px rgba(0,0,0,0.2);
  display: flex;
  justify-content: center;
  font-size: 1.2vw;
  cursor: pointer;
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
	padding: 0 1vw;
}
:deep(.el-upload--picture-card) {
  width: 6vw;
  height: 6vw;
}
:deep(.el-icon) {
  width: 2vw;
}

/* 图片列表样式 */
:deep(.el-upload-list__item) {
	width: 6vw !important;
	height: 6vw !important;
	position: relative;
	overflow: hidden;
}
.image-item {
	position: absolute;
	width: 100%;
	height: 100%;
}
.image-thumb {
	position: absolute;
	width: 100%;
	height: 100%;
	object-fit: cover;
	z-index: 1;
}
.delete-btn {
  position: absolute;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 3vw;
  cursor: pointer;
  z-index: 10;
  opacity: 0;
  transition: all 0.5s ease;
}
.delete-btn:hover {
  opacity: 1;
}



.chatrole {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: start;
}
.rolevary {
  margin-left: 4%;
  width: 96%;
  display: flex;
  align-items: start;
}
.rolevary2 {
  width: 100%;
  display: flex;
  align-items: start;
  justify-content: end;
}
.chatavatar {
  width: 13.5%;
  aspect-ratio: 1 / 1;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  border-radius: 50%;
  margin-top: 0.5vw;
}
.chatright {
  width: 84.5%;
  margin-left: 2%;
  display: flex;
  flex-direction: column;
}
.chatright2 {
  width: 89.5%;
  margin-left: 2%;
  display: flex;
  justify-content: end;
}
.charname {
  width: 100%;
  color: #000000;
  font-size: 1.3vw;
  font-family: Blueaka;
  padding: 0.1vw 0;
}
.chartalk {
  display: flex;
  width: 89%;
  margin-bottom: 0.4vw;
}
.chartalk2 {
  display: flex;
  justify-content: end;
  width: 98%;
  margin-bottom: 0.4vw;
  padding-right: 1.5vw;
}

.bubtool {
  position: absolute;
  top: 0;
  right: 0;
  width: 1.5vw;
  height: 2.8vw;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  opacity: 0;
  transition: all 0.5s ease;
}
.bubtool div {
  cursor: pointer;
  font-size: 1vw;
}
.bubtool div:hover {
  color: rgb(0, 136, 255)
}

.bubblebox {
  display: flex;
  padding-right: 1.5vw;
  position: relative;
}
.bubblebox:hover .bubtool{
  opacity: 1;
}
.emojibubble {
  position: relative;
  width: 14vw;
  height: 14vw;
  background-color: #ffffff;
  border: 2px solid #cdd3dc;
  border-radius: 0.5vw;
  display: flex;
  justify-content: center;
  align-items: center;
}
.emojiimgbox {
  width: 12.5vw;
  height: 12.5vw;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}
.emojiimgbox img {
  height: 100%;
  width: auto;
}

.photobubble {
  position: relative;
  background-color: #ffffff;
  border: 2px solid #cdd3dc;
  border-radius: 0.5vw;
  padding: 0.4vw;
  display: flex;
  max-width: 16vw;
}
.bubble {
  position: relative;
  font-family: Blueaka;
  font-size: 1.2vw;
  line-height: 1.6vw;
  color: #fff;
  background-color: #4b5a6f;
  border-radius: 0.5vw;
  padding: 0.58vw 0.7vw;
  /* 关键部分：让英文单词也能自动换行 */
  word-wrap: break-word;
  word-break: break-all;
  white-space: pre-wrap;
}
.inputedit {
  background-color: transparent;
  border: none;
  font-family: Blueaka;
  font-size: 1.2vw;
  line-height: 1.6vw;
  color: #fff;
  width: auto;
}
.bubble::after {
  content: '';
  position: absolute;
  right: 99.8%;
  top: 25%;
  border-width: 0.4vw;
  border-style: solid;
  border-color: transparent #4b5a6f transparent transparent;
}
.bubble2 {
  position: relative;
  font-family: Blueaka;
  font-size: 1.2vw;
  line-height: 1.6vw;
  color: #fff;
  background-color: #4b5a6f;
  border-radius: 0.5vw;
  padding: 0.58vw 0.7vw;
  /* 关键部分：让英文单词也能自动换行 */
  word-wrap: break-word;
  word-break: break-all;
  white-space: pre-wrap;
}
.bubblebox2 {
  display: flex;
  padding-left: 1.5vw;
  position: relative;
}
.bubtool2 {
  position: absolute;
  top: 0;
  left: 0;
  width: 1.5vw;
  height: 2.8vw;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  opacity: 0;
  transition: all 0.5s ease;
}
.bubtool2 div {
  cursor: pointer;
  font-size: 1vw;
}
.bubtool2 div:hover {
  color: rgb(0, 136, 255)
}
.bubblebox2:hover .bubtool2 {
  opacity: 1;
}

.bubble3 {
  position: relative;
  font-family: Blueaka;
  font-size: 1.2vw;
  line-height: 1.6vw;
  color: #fff;
  background-color: #4a8ac6;
  border-radius: 0.5vw;
  padding: 0.58vw 0.7vw;
  /* 关键部分：让英文单词也能自动换行 */
  word-wrap: break-word;
  word-break: break-all;
  white-space: pre-wrap;
}
.bubble3::after {
  content: '';
  position: absolute;
  left: 99.8%;
  top: 25%;
  border-width: 0.4vw;
  border-style: solid;
  border-color: transparent transparent transparent #4a8ac6;
}
.bubble4 {
  position: relative;
  font-family: Blueaka;
  font-size: 1.2vw;
  line-height: 1.6vw;
  color: #fff;
  background-color: #4a8ac6;
  border-radius: 0.5vw;
  padding: 0.58vw 0.7vw;
  /* 关键部分：让英文单词也能自动换行 */
  word-wrap: break-word;
  word-break: break-all;
  white-space: pre-wrap;
}

.rolevary3 {
  margin-top: 0.5vw;
  margin-bottom: 0.5vw;
  width: 100%;
  display: flex;
  justify-content: center;
}
.story {
  width: 81%;
  border-radius: 0.7vw;
  border: 1px solid #cdd3dc;
  background-color: #ffedf1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-image: url('/src/assets/story.png');
  background-repeat: no-repeat;       /* 不重复 */
  background-position: right top;  /* 位于右侧中间 */
  background-size: 30%;
  position: relative;
}
.story:hover .bubtool2 {
  opacity: 1;
}
.story_title {
  width: 90%;
  height: 2.3vw;
  border-bottom: 1px solid #87929e;
  font-family: Blueaka;
  font-size: 1.3vw;
  display: flex;
  align-items: center;
  margin-top: 0.7vw;
}
.story_title span {
  width: 4px;
  margin-right: 7px;
  height: 75%;
  background-color: #fc96ab;
}
.story_btn {
  width: 88%;
  padding: 0.7vw 1vw;
  background-color: #fc96ab;
  border-radius: 0.5vw;
  box-shadow: 0px 0px 5px rgba(0,0,0,0.2);
  font-family: Blueaka;
  font-size: 1.05vw;
  line-height: 1.3vw;
  color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 0.7vw;
  margin-bottom: 0.6vw;
  text-align: center;
  /* 关键部分：让英文单词也能自动换行 */
  word-wrap: break-word;
  word-break: break-all;
  white-space: pre-wrap;
}

.reply {
  width: 81%;
  border-radius: 0.7vw;
  border: 1px solid #cdd3dc;
  background-color: #f3f7f8;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-image: url('/src/assets/reply.png');
  background-repeat: no-repeat;       /* 不重复 */
  background-position: right top;  /* 位于右侧中间 */
  background-size: 60%;
  position: relative;
}
.reply:hover .bubtool2 {
  opacity: 1;
}
.reply_title {
  width: 90%;
  height: 2.3vw;
  border-bottom: 1px solid #87929e;
  font-family: Blueaka;
  font-size: 1.3vw;
  display: flex;
  align-items: center;
  margin-top: 0.7vw;
  margin-bottom: 0.7vw;
}
.reply_title span {
  width: 4px;
  margin-right: 7px;
  height: 75%;
  background-color: #3493f9;
}
.reply_btn {
  width: 88%;
  padding: 0.7vw 1vw;
  background-color: #ffffff;
  border-radius: 0.5vw;
  box-shadow: 0px 0px 5px rgba(0,0,0,0.2);
  font-family: Blueaka;
  font-size: 1.05vw;
  line-height: 1.3vw;
  color: #494949;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 0.6vw;
  text-align: center;
  /* 关键部分：让英文单词也能自动换行 */
  word-wrap: break-word;
  word-break: break-all;
  white-space: pre-wrap;
}

.narration {
  width: 84%;
  border-radius: 0.5vw;
  background-color: #e1e7ec;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  text-align: center;
  font-family: Blueaka;
  font-size: 1.05vw;
}
.narration_btn {
  width: 100%;
  padding: 0.3vw 0.7vw;
  /* 关键部分：让英文单词也能自动换行 */
  word-wrap: break-word;
  word-break: break-all;
  white-space: pre-wrap;
}
.narration:hover .bubtool2 {
  opacity: 1;
}

.insertline {
  width: 90%;
  margin-left: 5%;
  height: 1px;
  border-bottom: 1px dashed #989898;
  margin-bottom: 1.1vw;
  margin-top: 0.2vw;
  font-family: Blueaka;
  font-size: 1vw;
  display: flex;
  justify-content: space-between;
}
.insertline div {
  cursor: pointer;
  height: 1.1vw;
}
.insertline div:hover {
  color: #3493f9;
}


.emojibox {
  position: absolute;
  left: 5%;
  bottom: 27%;
  width: 90%;
  background-color: #ffffff;
  border-radius: 0.5vw;
  overflow: hidden;
  box-shadow: 0px 0px 10px rgba(0,0,0,0.4);
  z-index: 100;
  display: flex;
  flex-direction: column;
}
.emojititle {
  width: 100%;
  font-size: 1.3vw;
  font-family: Blueaka;
  color: #000000;
  user-select: none;
  display: flex;
  justify-content: space-between;
  padding: 0.4vw 1vw;
}
.emojiselect {
  width: 100%;
  font-size: 1.1vw;
  font-family: Blueaka;
  color: #a8a8a8;
  user-select: none;
  display: flex;
  flex-wrap: wrap;
  padding: 0.1vw 1.3vw;
}
.emojiselectchild {
  display: flex;
  align-items: center;
  margin-bottom: 0.3vw;
}
.emojiselectchild div {
  color: #a8a8a8;
  cursor: pointer;
}
.emojicon {
  width: 100%;
  display: flex;
  justify-content: start;
  align-items: start;
  flex-wrap: wrap;
  padding-top: 0.5vw;
  user-select: none;
}
.emojicon div {
  display: flex;
  width: 7vw;
  height: 7vw;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  border-radius: 1vw;
  border:0.5px solid #afafaf;
  margin-left: 1.2vw;
  margin-bottom: 0.7vw;
  cursor: pointer;
}
.emojicon div img {
  height: 100%;
  width: auto;
}
.emojibtn {
  width: 100%;
  height: 3vw;
  display: flex;
  align-items: center;
  margin: 0 0 0.3vw 0.5vw;
}
.emojibtn div {
  width: 4vw;
  height: 80%;
  border:0.5px solid #afafaf;
  box-shadow: 0px 0px 10px rgba(0,0,0,0.2);
  border-radius: 0.5vw;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-left: 0.5vw;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1vw;
  color: #a8abb2;
}
.emojibtn div:hover {
  background-color: #f0f0f0;
}
</style>

<style>
/* 针对 effect 的 class：is-customized */
.el-popper.is-customized {
  padding: 0.4vw 1vw;
  background: #bdbdbd;
  font-size: 0.9vw;
  font-family: Blueaka;
  color: #fff;
  border-radius: 0.5vw;
  box-shadow: 0 4px 10px rgba(0,0,0,0.25);
}
.el-popper.is-customized .el-popper__arrow::before {
  background: #bdbdbd;
}
</style>
