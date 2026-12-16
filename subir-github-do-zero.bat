@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ============================================
echo   Subir projeto DO ZERO para o GitHub
echo ============================================
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Git nao encontrado no computador. Instale o Git antes de continuar.
    pause
    exit /b 1
)

if exist ".git" (
    echo [AVISO] Ja existe uma pasta .git neste projeto.
    set /p RESET_GIT="Deseja reiniciar o historico Git do zero mesmo assim? (S/N): "
    if /i "!RESET_GIT!"=="S" (
        rmdir /s /q ".git"
        echo Historico Git antigo removido.
        echo.
    ) else (
        echo Mantendo historico atual e apenas reconfigurando o repositorio remoto...
        echo.
    )
)

if not exist ".git" (
    git init
    if errorlevel 1 (
        echo [ERRO] Falha ao iniciar o Git.
        pause
        exit /b 1
    )
)

git config user.name >nul 2>&1
if errorlevel 1 (
    set /p GIT_NAME="Digite seu nome para o Git (ex: Joao Silva): "
    if not "!GIT_NAME!"=="" git config user.name "!GIT_NAME!"
)

git config user.email >nul 2>&1
if errorlevel 1 (
    set /p GIT_EMAIL="Digite seu e-mail do GitHub: "
    if not "!GIT_EMAIL!"=="" git config user.email "!GIT_EMAIL!"
)

:ASK_URL
set /p REPO_URL="Cole a URL do repositorio no GitHub (ex: https://github.com/Benitoefl/melhores_do_ano.git): "
if "%REPO_URL%"=="" (
    echo A URL nao pode ficar vazia.
    goto ASK_URL
)

set /p COMMIT_MSG="Mensagem do primeiro commit (Enter para padrao): "
if "%COMMIT_MSG%"=="" set COMMIT_MSG=Primeiro commit - Melhores do Ano

git add .
git diff --cached --quiet
if %errorlevel%==0 (
    echo Nenhuma alteracao pendente para commitar.
) else (
    git commit -m "%COMMIT_MSG%"
    if errorlevel 1 (
        echo [ERRO] Falha ao criar commit.
        pause
        exit /b 1
    )
)

git branch -M main

git remote get-url origin >nul 2>&1
if errorlevel 1 (
    git remote add origin "%REPO_URL%"
) else (
    git remote set-url origin "%REPO_URL%"
)

echo.
echo Enviando arquivos para %REPO_URL% ...
git push -u origin main
if errorlevel 1 (
    echo.
    echo [ERRO] Nao foi possivel enviar para o GitHub.
    echo Dica: se o repositorio no GitHub ja foi criado com README, tente criar um repositorio vazio ou rodar "git push -u origin main --force" manualmente.
    pause
    exit /b 1
)

echo.
echo [OK] Projeto enviado do zero para o GitHub com sucesso!
pause
