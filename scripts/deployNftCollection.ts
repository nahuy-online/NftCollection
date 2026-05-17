import { Address, beginCell, toNano } from '@ton/core';
import { NftCollection } from '../wrappers/NftCollection';
import { NetworkProvider, compile } from '@ton/blueprint';

export async function run(provider: NetworkProvider) {
    const owner = Address.parse('0QBycgJ7cxTLe4Y84HG6tOGQgf-284Es4zJzVJM8R2h1U_av');   // замените
    const contentUrl = 'https://nahuy.online/nft/og/collection.json';                  // замените

    // Оффчейн-метаданные: флаг 0x01 + URL
    const content = beginCell()
        .storeUint(1, 8)
        .storeStringTail(contentUrl)
        .endCell();

    // Временно пустой код айтема (позже заменим)
    const nftItemCode = beginCell().endCell();

    // Роялти: 5% (50/1000)
    const royaltyParams = beginCell()
        .storeUint(50, 16)
        .storeUint(1000, 16)
        .storeAddress(owner)
        .endCell();

    // Компилируем код коллекции
    const code = await compile('NftCollection');

    // Данные для инициализации контракта
    const data = beginCell()
        .storeAddress(owner)
        .storeRef(content)
        .storeRef(nftItemCode)
        .storeRef(royaltyParams)
        .storeUint(0, 257)   // next_item_index = 0
        .endCell();

    // Открываем обёртку (для получения адреса)
    const collection = provider.open(
        NftCollection.createFromConfig(
            { owner, content, nftItemCode, royaltyParams },
            code
        )
    );

    // Отправляем транзакцию с инициализацией
    await provider.sender().send({
        to: collection.address,
        value: toNano('0.1'),
        init: { code, data },
        body: beginCell().endCell(),   // пустое тело — контракт сам прочитает data
    });

    console.log('Ожидаем деплой...');
    await provider.waitForDeploy(collection.address);
    console.log('✅ Коллекция задеплоена по адресу:', collection.address.toString());
}