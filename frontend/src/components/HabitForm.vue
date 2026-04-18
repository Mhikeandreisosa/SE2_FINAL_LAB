<template>
  <div class="glass-panel form-panel">
    <h3>Log a Habit or Activity</h3>
    <form @submit.prevent="submitHabit">
      <div class="form-group">
        <label for="activity">What did you do today?</label>
        <input 
          type="text" 
          id="activity" 
          v-model="activity" 
          placeholder="e.g., Read 20 pages, Ran 5km, Procrastinated..."
          required
          :disabled="loading"
        />
      </div>
      
      <div v-if="error" class="error-msg">
        {{ error }}
      </div>

      <button type="submit" :disabled="loading || !activity.trim()">
        <span v-if="loading" class="spinner"></span>
        <span v-else>Log Activity & Get Advice</span>
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const props = defineProps({
  username: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['habit-logged'])

const activity = ref('')
const loading = ref(false)
const error = ref('')

const submitHabit = async () => {
  if (!activity.value.trim()) return

  loading.value = true
  error.value = ''

  try {
    const payload = {
      username: props.username,
      activity: activity.value.trim()
    }
    
    await axios.post('/habits', payload)
    
    // Clear input on success
    activity.value = ''
    
    // Notify parent to refresh history
    emit('habit-logged')
    
  } catch (err) {
    console.error('Error logging habit:', err)
    error.value = err.response?.data?.error || 'An error occurred while logging the activity. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-panel {
  border-top: 4px solid var(--primary);
}
.error-msg {
  color: #fca5a5;
  background: rgba(239, 68, 68, 0.1);
  padding: 0.75rem;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  font-size: 0.875rem;
}
</style>
