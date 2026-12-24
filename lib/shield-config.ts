/** Tạo tệp cài đặt DNS cho iPhone và Windows từ địa chỉ máy chủ DoH. */
const PROFILE_UUID = '6f1c2a9e-3b4d-4c8e-9a17-5d2e8b0f4a61'
const DNS_PAYLOAD_UUID = 'b2a7d5c4-8e1f-4f3a-a6c9-0d7b3e9f1c52'
const PROFILE_ID = 'vn.chongluadao.dns'

/** Chỉ nhận địa chỉ https, không có ký tự phá vỡ XML hay lệnh PowerShell. */
export function parseDohUrl(value: string | undefined): URL | null {
  if (!value || !/^https:\/\/[a-z0-9.-]+(\/[a-z0-9._/-]*)?$/i.test(value)) return null
  return new URL(value)
}

export function buildMobileConfig(doh: URL): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>DNSSettings</key>
      <dict>
        <key>DNSProtocol</key><string>HTTPS</string>
        <key>ServerURL</key><string>${doh.href}</string>
      </dict>
      <key>PayloadType</key><string>com.apple.dnsSettings.managed</string>
      <key>PayloadIdentifier</key><string>${PROFILE_ID}.settings</string>
      <key>PayloadUUID</key><string>${DNS_PAYLOAD_UUID}</string>
      <key>PayloadDisplayName</key><string>DNS chặn lừa đảo và cờ bạc</string>
      <key>PayloadVersion</key><integer>1</integer>
    </dict>
  </array>
  <key>PayloadDisplayName</key><string>Lá chắn chống lừa đảo</string>
  <key>PayloadDescription</key><string>Chặn tên miền lừa đảo và cờ bạc. Gỡ bất cứ lúc nào trong Cài đặt.</string>
  <key>PayloadIdentifier</key><string>${PROFILE_ID}</string>
  <key>PayloadType</key><string>Configuration</string>
  <key>PayloadUUID</key><string>${PROFILE_UUID}</string>
  <key>PayloadVersion</key><integer>1</integer>
</dict>
</plist>
`
}

export function buildWindowsScript(doh: URL, action: 'install' | 'remove'): string {
  const header = `# Chay trong PowerShell voi quyen Administrator (Windows 11)
#Requires -RunAsAdministrator
$ErrorActionPreference = 'Stop'
$adapters = Get-NetAdapter -Physical | Where-Object Status -eq 'Up'
`
  if (action === 'remove') {
    return `${header}foreach ($a in $adapters) { Set-DnsClientServerAddress -InterfaceIndex $a.ifIndex -ResetServerAddresses }
Clear-DnsClientCache
Write-Host 'Da tra DNS ve tu dong.'
`
  }
  return `${header}# Tra IP cua may chu truoc khi doi DNS
$ips = @(Resolve-DnsName -Name '${doh.hostname}' -Type A | Where-Object IPAddress | Select-Object -ExpandProperty IPAddress)
if (-not $ips) { throw 'Khong tim thay may chu DNS.' }
foreach ($ip in $ips) {
  Remove-DnsClientDohServerAddress -ServerAddress $ip -ErrorAction SilentlyContinue
  Add-DnsClientDohServerAddress -ServerAddress $ip -DohTemplate '${doh.href}' -AllowFallbackToUdp $false -AutoUpgrade $true
}
foreach ($a in $adapters) { Set-DnsClientServerAddress -InterfaceIndex $a.ifIndex -ServerAddresses $ips }
Clear-DnsClientCache
Write-Host 'Da bat. Neu mat mang, chay tep go cai dat.'
`
}
