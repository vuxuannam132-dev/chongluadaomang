const boxes = ['gambling', 'scam'].map((id) => document.getElementById(id))
const statusLine = document.getElementById('status')
const button = document.getElementById('refresh')

async function render() {
  const { settings = { gambling: true, scam: true }, status } = await chrome.storage.local.get(['settings', 'status'])
  boxes.forEach((box) => { box.checked = settings[box.id] })
  if (!status) {
    statusLine.textContent = 'Chưa tải xong danh sách.'
    return
  }
  const total = Object.values(status.counts).reduce((sum, n) => sum + n, 0)
  statusLine.textContent = status.errors.length
    ? `Lỗi cập nhật: ${status.errors.join('; ')}. Đang giữ danh sách cũ.`
    : `Đang chặn ${total.toLocaleString('vi-VN')} tên miền. Cập nhật lúc ${new Date(status.updatedAt).toLocaleString('vi-VN')}.`
}

async function update() {
  button.disabled = true
  statusLine.textContent = 'Đang cập nhật…'
  await chrome.runtime.sendMessage('refresh')
  button.disabled = false
  await render()
}

boxes.forEach((box) => box.addEventListener('change', async () => {
  await chrome.storage.local.set({ settings: Object.fromEntries(boxes.map((b) => [b.id, b.checked])) })
  await update()
}))
button.addEventListener('click', update)
render()
