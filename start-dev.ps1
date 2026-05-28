# ==================================================
# BhashaBridge AI - Local Development Auto Launcher
# ==================================================

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "      BhashaBridge AI Local Booter" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check database connection in background or prompt
Write-Host "[*] Launching BhashaBridge AI JRE Backend on port 8080..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; mvn spring-boot:run"

# Wait a brief moment
Start-Sleep -Seconds 4

Write-Host "[*] Launching BhashaBridge AI Next.js Portal on port 3000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm install; npm run dev"

Write-Host ""
Write-Host "[+] Successfully triggered boots!" -ForegroundColor Mint
Write-Host "[+] JRE API: http://localhost:8080/api" -ForegroundColor Mint
Write-Host "[+] Web Portal: http://localhost:3000" -ForegroundColor Mint
Write-Host ""
Write-Host "To test without DB setups, log in with admin / admin credentials!" -ForegroundColor Cyan
