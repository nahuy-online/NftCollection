import { Address, beginCell, toNano } from '@ton/core';
import { NetworkProvider } from '@ton/blueprint';
import { TonClient } from '@ton/ton';

export async function run(provider: NetworkProvider) {
    const client = new TonClient({
        endpoint: 'https://testnet.toncenter.com/api/v2/jsonRPC',
        apiKey: process.env.TONCENTER_API_KEY,
    });

    const collectionAddress = Address.parse('EQBn45vSs1GNgmISVfXO18BJL2tOXkt_lN9uFI6OVwS41_zZ');
    const to = Address.parse('0QBycgJ7cxTLe4Y84HG6tOGQgf-284Es4zJzVJM8R2h1U_av'); // адрес получателя NFT

    // 1. Получаем текущий next_item_index
    const indexResult = await client.runMethod(collectionAddress, 'get_next_item_index');
    const nextItemIndex = indexResult.stack.readBigNumber();
    console.log('Минтим NFT с индексом:', nextItemIndex.toString());

    // 2. Готовим индивидуальный контент NFT
    const nftContentUrl = 'https://nahuy.online/nft/og/json/1.json'; // ваш URL метаданных
    const itemContent = beginCell()
        .storeUint(1, 8)                  // флаг off-chain контента
        .storeStringTail(nftContentUrl)
        .endCell();

    // 3. Параметры роялти (такие же, как при деплое коллекции)
    const royaltyParams = beginCell()
        .storeUint(50, 16)               // числитель (5%)
        .storeUint(1000, 16)             // знаменатель
        .storeAddress(to)                // адрес получателя роялти (можно заменить на другой)
        .endCell();

    // 4. Формируем тело сообщения mint в ТОЧНОМ соответствии с контрактом:
    //    op=1, query_id, owner_address, content, royalty_params
    const body = beginCell()
        .storeUint(1, 32)                 // op = mint
        .storeUint(0, 64)                 // query_id
        .storeAddress(to)                 // owner_address (будущий владелец NFT)
        .storeRef(itemContent)            // индивидуальный контент
        .storeRef(royaltyParams)          // параметры роялти
        .endCell();

    // 5. Отправляем транзакцию на контракт коллекции
    await provider.sender().send({
        to: collectionAddress,
        value: toNano('0.03'),            // достаточно для газа и комиссий
        body,
    });

    console.log('✅ Транзакция минта отправлена для индекса:', nextItemIndex.toString());
    console.log('Проверьте транзакцию: https://testnet.tonscan.org/address/' + collectionAddress.toString({ testOnly: true }));
}