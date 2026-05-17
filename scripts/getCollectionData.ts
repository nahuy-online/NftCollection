import { Address, TonClient } from '@ton/ton';

export async function run() {
    const endpoint = process.env.TON_ENDPOINT || 'https://testnet.toncenter.com/api/v2/jsonRPC';
    const apiKey = process.env.TONCENTER_API_KEY;

    const client = new TonClient({
        endpoint,
        apiKey,
    });

    const collectionAddress = Address.parse('EQBn45vSs1GNgmISVfXO18BJL2tOXkt_lN9uFI6OVwS41_zZ');

    // get_collection_data возвращает (owner, content, nft_item_code) — три значения
    const result = await client.runMethod(collectionAddress, 'get_collection_data');

    const ownerAddress = result.stack.readAddress();
    const collectionContent = result.stack.readCell();
    const nftItemCode = result.stack.readCell();

    console.log('Owner address:', ownerAddress.toString());
    console.log('Collection content cell hash:', collectionContent.hash().toString('hex'));
    console.log('NFT item code cell hash:', nftItemCode.hash().toString('hex'));
}