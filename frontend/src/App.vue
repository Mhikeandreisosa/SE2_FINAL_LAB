<template>
  <!-- LOGIN -->
  <div v-if="!userLoggedIn" class="login-screen">
    <div class="login-card">
      <div class="login-logo">🌱</div>
      <h1>Growth Tracker</h1>
      <p class="sub">Track habits. Build discipline.<br>Get coached by AI.</p>
      <div class="form-group">
        <label for="username-input">Your Username</label>
        <input id="username-input" type="text" v-model="usernameInput"
          placeholder="e.g., alex_dev" @keyup.enter="login" />
      </div>
      <div v-if="loginError" class="error-msg">{{ loginError }}</div>
      <button class="btn btn-primary btn-full" @click="login" :disabled="!usernameInput.trim()">
        Start My Journey →
      </button>
      <div class="divider"></div>
      <p style="text-align:center;font-size:12px;color:var(--text3);">Powered by Groq AI · Node.js · MySQL</p>
    </div>
  </div>

  <!-- DASHBOARD LAYOUT -->
  <div v-else id="app">
    <!-- SIDEBAR -->
    <aside class="sidebar">
      <div class="sidebar-logo">
        <div class="logo-wrap">
          <div class="logo-icon">🌱</div>
          <div class="logo-text">
            <h2>GrowthAI</h2>
            <p>Discipline Tracker</p>
          </div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <span class="nav-label">Overview</span>
        <button id="nav-dashboard" class="nav-item" :class="{active:page==='dashboard'}" @click="page='dashboard'">
          <span class="nav-icon">🏠</span> Dashboard
        </button>

        <span class="nav-label">Habits</span>
        <button id="nav-log" class="nav-item" :class="{active:page==='log'}" @click="page='log'">
          <span class="nav-icon">✏️</span> Log Habit
        </button>
        <button id="nav-habits" class="nav-item" :class="{active:page==='habits'}" @click="page='habits'">
          <span class="nav-icon">📋</span> My Habits
        </button>
        <button id="nav-history" class="nav-item" :class="{active:page==='history'}" @click="page='history'">
          <span class="nav-icon">🕒</span> History
        </button>

        <span class="nav-label">AI</span>
        <button id="nav-ai" class="nav-item" :class="{active:page==='ai'}" @click="page='ai'">
          <span class="nav-icon">🤖</span> AI Coach
        </button>
      </nav>

      <div class="sidebar-user">
        <div class="user-card">
          <div class="avatar">{{ username.charAt(0).toUpperCase() }}</div>
          <div class="user-meta">
            <div class="uname">{{ username }}</div>
            <div class="urole">Habit Tracker</div>
          </div>
          <button id="btn-logout" class="btn-logout" @click="logout" title="Logout">⏻</button>
        </div>
      </div>
    </aside>

    <!-- MAIN -->
    <main class="main-content">

      <!-- ── DASHBOARD ── -->
      <template v-if="page==='dashboard'">
        <div class="page-header">
          <h1>Dashboard</h1>
          <p>Welcome back, <strong style="color:var(--p3)">{{ username }}</strong>! Here's your growth overview.</p>
        </div>
        <div class="page-body">
          <div class="stats-grid">
            <div class="stat-card s-purple">
              <div class="stat-icon purple">📋</div>
              <div>
                <div class="stat-label">Total Habits</div>
                <div class="stat-value">{{ history.length }}</div>
              </div>
            </div>
            <div class="stat-card s-green">
              <div class="stat-icon green">🔥</div>
              <div>
                <div class="stat-label">Day Streak</div>
                <div class="stat-value">{{ streak }}</div>
              </div>
            </div>
            <div class="stat-card s-cyan">
              <div class="stat-icon cyan">🤖</div>
              <div>
                <div class="stat-label">AI Responses</div>
                <div class="stat-value">{{ history.filter(h=>h.advice).length }}</div>
              </div>
            </div>
            <div class="stat-card s-amber">
              <div class="stat-icon amber">⭐</div>
              <div>
                <div class="stat-label">Today</div>
                <div class="stat-value">{{ todayCount }}</div>
              </div>
            </div>
          </div>

          <div class="two-col">
            <!-- Recent -->
            <div class="card">
              <div class="section-title">⚡ Recent Activity</div>
              <div v-if="history.length===0" class="empty" style="padding:24px 0">
                <div class="ei">📝</div>
                <p>No habits logged yet.</p>
              </div>
              <div v-else class="habit-list">
                <div v-for="item in history.slice(0,4)" :key="item.id" class="habit-item">
                  <div class="habit-header">
                    <span class="habit-activity">{{ item.activity }}</span>
                    <span class="habit-date">{{ fDate(item.created_at) }}</span>
                  </div>
                  <div v-if="item.advice" class="ai-box">
                    <div class="ai-label">🤖 AI Coach</div>
                    <div>{{ item.advice }}</div>
                  </div>
                </div>
              </div>
              <button v-if="history.length>4" class="btn btn-ghost" style="margin-top:14px;width:100%;font-size:13px;" @click="page='history'">
                View All History →
              </button>
            </div>

            <!-- Streak -->
            <div class="card">
              <div class="section-title">🔥 Streak Tracker</div>
              <div class="streak-big">{{ streak }}</div>
              <p style="text-align:center;font-size:13px;color:var(--text3);margin:6px 0 20px;">day streak</p>
              <div class="streak-grid" style="justify-content:center;margin-bottom:16px;">
                <div v-for="(d,i) in streakDays" :key="i" class="streak-cell"
                  :class="{done:d.has,today:d.isToday}" :title="d.label"></div>
              </div>
              <div style="display:flex;gap:14px;font-size:11px;color:var(--text3);justify-content:center;margin-bottom:18px;">
                <span>🟢 Active</span>
                <span>🟣 Today</span>
                <span>⬜ Missed</span>
              </div>
              <button id="btn-log-now" class="btn btn-primary btn-full" @click="page='log'">
                ✏️ Log a Habit Now
              </button>
            </div>
          </div>
        </div>
      </template>

      <!-- ── LOG HABIT ── -->
      <template v-else-if="page==='log'">
        <div class="page-header">
          <h1>Log Habit</h1>
          <p>Track your daily habits and build unstoppable streaks.</p>
        </div>
        <div class="page-body">
          <div class="two-col">
            <div class="card">
              <div class="section-title">✏️ New Activity</div>
              <div class="form-group">
                <label for="habit-input">What did you do today?</label>
                <input id="habit-input" type="text" v-model="newActivity"
                  placeholder="e.g., Read 20 pages, Ran 5km, Meditated 10 mins..."
                  :disabled="logging" @keyup.enter="logHabit" />
              </div>
              <div v-if="logError" class="error-msg">{{ logError }}</div>
              <div v-if="lastAdvice" class="advice-card" style="margin-bottom:18px;">
                <div class="ai-label" style="margin-bottom:8px;">🤖 AI Coach says</div>
                <p style="font-size:14px;color:var(--text);line-height:1.7;">{{ lastAdvice }}</p>
              </div>
              <button id="btn-submit-habit" class="btn btn-primary btn-full" @click="logHabit" :disabled="logging||!newActivity.trim()">
                <span v-if="logging" class="spinner"></span>
                <span v-else>Log Activity &amp; Get AI Advice ✨</span>
              </button>
            </div>

            <div class="card" style="text-align:center;">
              <div class="section-title" style="justify-content:center;">🔥 Your Streak</div>
              <div class="streak-big" style="margin:16px 0 6px;">{{ streak }}</div>
              <p style="font-size:13px;color:var(--text3);margin-bottom:20px;">day streak — keep going!</p>
              <div class="streak-grid" style="justify-content:center;margin-bottom:16px;">
                <div v-for="(d,i) in streakDays" :key="i" class="streak-cell"
                  :class="{done:d.has,today:d.isToday}" :title="d.label"></div>
              </div>
              <div style="background:var(--glass);border:1px solid var(--border);border-radius:10px;padding:14px;margin-top:8px;">
                <div style="font-size:13px;color:var(--text3);">Logged today</div>
                <div style="font-size:26px;font-weight:800;color:var(--text);margin-top:4px;">{{ todayCount }} <span style="font-size:14px;font-weight:400;color:var(--text3);">habit(s)</span></div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- ── MY HABITS ── -->
      <template v-else-if="page==='habits'">
        <div class="page-header">
          <h1>My Habits</h1>
          <p>All your logged habits with AI coaching advice.</p>
        </div>
        <div class="page-body">
          <div v-if="loadingHistory" style="text-align:center;padding:60px;color:var(--text3);">
            <div class="spinner" style="margin:0 auto 12px;width:24px;height:24px;border-color:rgba(124,58,237,0.3);border-top-color:var(--p2);"></div>
            Loading...
          </div>
          <div v-else-if="history.length===0" class="empty">
            <div class="ei">📋</div>
            <h3>No habits logged yet</h3>
            <p>Start building your routine!</p>
            <button class="btn btn-primary" style="margin-top:18px;" @click="page='log'">Log First Habit</button>
          </div>
          <div v-else class="habit-list">
            <div v-for="item in history" :key="item.id" class="habit-item">
              <div class="habit-header">
                <span class="habit-activity">{{ item.activity }}</span>
                <span class="habit-date">{{ fDate(item.created_at) }}</span>
              </div>
              <div v-if="item.advice" class="ai-box">
                <div class="ai-label">🤖 AI Coach</div>
                <div>{{ item.advice }}</div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- ── HISTORY ── -->
      <template v-else-if="page==='history'">
        <div class="page-header">
          <h1>History</h1>
          <p>A complete log of your growth journey — every step counts.</p>
        </div>
        <div class="page-body">
          <div v-if="history.length===0" class="empty">
            <div class="ei">🕒</div>
            <h3>No history yet</h3>
            <p>Your logged habits will appear here.</p>
          </div>
          <div v-else style="display:flex;flex-direction:column;gap:10px;">
            <div v-for="(item,i) in history" :key="item.id" class="history-item">
              <div class="history-num">#{{ history.length - i }}</div>
              <div style="flex:1;">
                <div style="font-size:14px;font-weight:600;color:var(--text);margin-bottom:4px;">{{ item.activity }}</div>
                <div style="font-size:11px;color:var(--text3);margin-bottom:8px;">{{ fDate(item.created_at) }}</div>
                <div v-if="item.advice" class="ai-box">
                  <div class="ai-label">🤖 AI Coach</div>
                  <div>{{ item.advice }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- ── AI COACH ── -->
      <template v-else-if="page==='ai'">
        <div class="page-header">
          <h1>AI Coach</h1>
          <p>Chat live with your personal discipline coach, powered by Groq AI.</p>
        </div>
        <div class="page-body">
          <div class="chat-wrap">
            <div class="chat-messages" ref="chatBox">
              <div class="chat-msg ai">
                <div class="chat-av">🤖</div>
                <div class="chat-bubble">
                  Hey <strong>{{ username }}</strong>! 👋 I'm your AI Coach. Ask me anything — habits, discipline, productivity, or motivation. I'm here to help you grow! 💪
                </div>
              </div>
              <div v-for="(msg,i) in chatMsgs" :key="i" class="chat-msg" :class="msg.role">
                <div class="chat-av">{{ msg.role==='ai' ? '🤖' : username.charAt(0).toUpperCase() }}</div>
                <div class="chat-bubble">
                  <span v-if="msg.loading" class="spinner" style="border-color:rgba(255,255,255,0.15);border-top-color:var(--p3);"></span>
                  <span v-else>{{ msg.content }}</span>
                </div>
              </div>
            </div>
            <div class="chat-input-row">
              <input id="chat-input" type="text" v-model="chatInput"
                placeholder="Ask your coach anything..."
                @keyup.enter="sendChat" :disabled="chatLoading" />
              <button id="btn-send-chat" class="btn btn-primary" @click="sendChat" :disabled="chatLoading||!chatInput.trim()">
                <span v-if="chatLoading" class="spinner"></span>
                <span v-else>Send ✨</span>
              </button>
            </div>
          </div>
        </div>
      </template>

    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import axios from 'axios'

axios.defaults.baseURL = 'http://localhost:3000/api'

const userLoggedIn = ref(false)
const usernameInput = ref('')
const username = ref('')
const loginError = ref('')
const page = ref('dashboard')

const history = ref([])
const loadingHistory = ref(false)
const newActivity = ref('')
const logging = ref(false)
const logError = ref('')
const lastAdvice = ref('')

const chatMsgs = ref([])
const chatInput = ref('')
const chatLoading = ref(false)
const chatBox = ref(null)

const todayCount = computed(() => {
  const t = new Date().toDateString()
  return history.value.filter(h => new Date(h.created_at).toDateString() === t).length
})

const streak = computed(() => {
  if (!history.value.length) return 0
  const days = new Set(history.value.map(h => new Date(h.created_at).toDateString()))
  let s = 0, d = new Date()
  while (days.has(d.toDateString())) { s++; d.setDate(d.getDate() - 1) }
  return s
})

const streakDays = computed(() => {
  const days = new Set(history.value.map(h => new Date(h.created_at).toDateString()))
  const today = new Date()
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(today.getDate() - (13 - i))
    return { label: d.toDateString(), has: days.has(d.toDateString()), isToday: i === 13 }
  })
})

const login = () => {
  const v = usernameInput.value.trim()
  if (v.length < 3) { loginError.value = 'Username must be at least 3 characters.'; return }
  username.value = v; userLoggedIn.value = true; loginError.value = ''
  localStorage.setItem('growth_username', v); fetchHistory()
}

const logout = () => {
  username.value = ''; userLoggedIn.value = false; history.value = []
  chatMsgs.value = []; usernameInput.value = ''; page.value = 'dashboard'
  localStorage.removeItem('growth_username')
}

const fetchHistory = async () => {
  if (!username.value) return
  loadingHistory.value = true
  try { const r = await axios.get(`/habits/${username.value}`); history.value = r.data.history }
  catch (e) { console.error(e) }
  finally { loadingHistory.value = false }
}

const logHabit = async () => {
  if (!newActivity.value.trim()) return
  logging.value = true; logError.value = ''; lastAdvice.value = ''
  try {
    const r = await axios.post('/habits', { username: username.value, activity: newActivity.value.trim() })
    lastAdvice.value = r.data.advice; newActivity.value = ''; await fetchHistory()
  } catch (e) { logError.value = e.response?.data?.error || 'Failed to log activity.' }
  finally { logging.value = false }
}

const sendChat = async () => {
  const msg = chatInput.value.trim()
  if (!msg || chatLoading.value) return
  chatMsgs.value.push({ role: 'user', content: msg }); chatInput.value = ''
  chatLoading.value = true; chatMsgs.value.push({ role: 'ai', content: '', loading: true })
  await nextTick(); if (chatBox.value) chatBox.value.scrollTop = chatBox.value.scrollHeight
  try {
    const r = await axios.post('/advice', { message: msg, username: username.value })
    chatMsgs.value[chatMsgs.value.length - 1] = { role: 'ai', content: r.data.advice, loading: false }
  } catch {
    chatMsgs.value[chatMsgs.value.length - 1] = { role: 'ai', content: 'Could not connect to AI. Please try again.', loading: false }
  } finally {
    chatLoading.value = false
    await nextTick(); if (chatBox.value) chatBox.value.scrollTop = chatBox.value.scrollHeight
  }
}

const fDate = d => new Date(d).toLocaleDateString(undefined, { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })

onMounted(() => {
  const s = localStorage.getItem('growth_username')
  if (s) { username.value = s; userLoggedIn.value = true; fetchHistory() }
})
</script>

<style scoped></style>
