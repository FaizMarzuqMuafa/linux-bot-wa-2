import axios from 'axios'
const key = (k) => (global.apiKeys && global.apiKeys[k]) || ''

const ourinApi = {
  cuki: {
    async sendNgl({ link, text }, opts = {}) {
      const { data } = await axios.get('https://api.cuki.biz.id/api/tools/sendngl', {
        params: { apikey: key('cuki') || 'cuki-x', link, text },
        timeout: opts.timeout || 30000
      })
      return data
    }
  }
}
export default ourinApi
