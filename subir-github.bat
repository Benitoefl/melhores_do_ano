@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ============================================
echo   Subindo alteracoes para o GitHub
echo ============================================
echo.

git status -s
echo.

set /p COMMIT_MSG="Digite a mensagem do commit (ou pressione Enter para padrao): "
if "%COMMIT_MSG%"=="" set COMMIT_MSG=Atualizacao Melhores do Ano

git add .
git diff --cached --quiet
if %errorlevel%==0 (
    echo Nenhuma alteracao nova para commitar. Tentando enviar commits pendentes...
) else (
    git commit -m "%COMMIT_MSG%"
    if errorlevel 1 (
        echo.
        echo [ERRO] Falha ao criar o commit.
        pause
        exit /b 1
    )
)

git push -u origin main
if errorlevel 1 (
    echo.
    echo [ERRO] Falha ao enviar para o GitHub. Verifique sua conexao ou autenticacao.
    pause
    exit /b 1
)

echo.
echo [OK] Tudo enviado para o GitHub! A Vercel fara o deploy automatico em instantes.
pause
