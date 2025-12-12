const puppeteer = require('puppeteer-core');

async function connectToChrome() {
  try {
    // Пробуем подключиться к существующему Chrome
    const browser = await puppeteer.connect({
      browserURL: 'http://localhost:9222',
      defaultViewport: null
    });
    
    console.log('Подключился к Chrome!');
    
    // Получаем все страницы
    const pages = await browser.pages();
    console.log(`Найдено страниц: ${pages.length}`);
    
    // Берем первую страницу или создаем новую
    let page = pages.length > 0 ? pages[0] : await browser.newPage();
    
    // Переходим на сайт
    await page.goto('https://google.com');
    console.log('Перешел на Google');
    
    // Делаем скриншот
    await page.screenshot({ path: 'screenshot.png' });
    console.log('Сделал скриншот');
    
  } catch (error) {
    console.error('Ошибка:', error.message);
  }
}

connectToChrome();