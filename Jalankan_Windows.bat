@echo off
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 (
    py -3 jalankan.py
) else (
    python jalankan.py
)
if errorlevel 1 (
    echo Pastikan Python 3.10 atau versi lebih baru telah terpasang.
    pause
)
