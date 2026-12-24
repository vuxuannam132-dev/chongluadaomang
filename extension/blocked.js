const REASONS = {
  gambling: 'Địa chỉ này nằm trong danh sách trang cờ bạc.',
  scam: 'Địa chỉ này nằm trong danh sách trang lừa đảo.',
}
document.getElementById('reason').textContent = REASONS[new URLSearchParams(location.search).get('type')] ?? REASONS.scam
document.getElementById('back').addEventListener('click', () => {
  if (history.length > 1) history.back()
  else location.href = 'about:blank'
})
