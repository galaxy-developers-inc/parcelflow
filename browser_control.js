const CDP = require('chrome-remote-interface');

async function main() {
    try {
        const client = await CDP();
        const {Network, Page, Runtime} = client;
        
        await Network.enable();
        await Page.enable();
        
        console.log('Подключился к Chrome!');
        
        await Page.navigate({url: 'https://kwork.ru'});
        
        console.log('Перешел на Kwork');
        
        await client.close();
    } catch (err) {
        console.error('Ошибка:', err);
    }
}

main();