@echo off
title SESAREGROUNDOFC MEDIA CLEANER
:: 1. Prelazak na X: particiju i ulazak u tvoj folder
x:
cd \sesaregroundofc

echo ==================================================
echo   🧹 CISCENJE SESAREGROUNDOFC SMECE IZ ARHIVE!
echo ==================================================
echo.

:: 2. Provera i aktivacija virtuelnog okruzenja
if exist env\Scripts\activate (
    echo [INFO] Povezujem se na virtuelno okruzenje...
    call env\Scripts\activate
    
    :: Potvrda uspesne veze
    python -c "print('✅ env uspesno povezan')"
) else (
    echo [GRESKA] Folder 'env' nije pronadjen u X:\sesaregroundofc
    pause
    exit
)

echo.
echo [INFO] Pokrecem clean_media.py...
echo.

:: 3. Pokretanje tvoje Python skripte
python clean_media.py

echo.
echo ==================================================
echo   ✨ Ciscenje zavrseno!
echo ==================================================
echo.
pause