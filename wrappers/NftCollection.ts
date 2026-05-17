import {
    Address,
    beginCell,
    Cell,
    Contract,
    ContractABI,
    contractAddress,
    ContractProvider,
    Sender,
    SendMode
} from '@ton/core';

export type NftCollectionConfig = {
    owner: Address;
    content: Cell;
    nftItemCode: Cell;
    royaltyParams: Cell;
    nextItemIndex?: bigint;
};

export function nftCollectionConfigToCell(config: NftCollectionConfig): Cell {
    return beginCell()
        .storeAddress(config.owner)                    // slice owner
        .storeRef(config.content)                      // content
        .storeRef(config.nftItemCode)                  // nft_item_code
        .storeRef(config.royaltyParams)                // royalty_params
        .storeUint(config.nextItemIndex ?? 0, 257)     // next_item_index
        .endCell();
}

export class NftCollection implements Contract {
    abi: ContractABI = { name: 'NftCollection' };

    constructor(readonly address: Address, readonly init?: { code: Cell; data: Cell }) {}

    static createFromAddress(address: Address) {
        return new NftCollection(address);
    }

    static createFromConfig(config: NftCollectionConfig, code: Cell, workchain = 0) {
        const data = nftCollectionConfigToCell(config);
        const init = { code, data };
        return new NftCollection(contractAddress(workchain, init), init);
    }

    async sendDeploy(provider: ContractProvider, via: Sender, value: bigint) {
        await provider.internal(via, {
            value,
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            body: beginCell().endCell(), // пустое тело — контракт сам инициализируется из данных
        });
    }

    // Метод mint для будущего использования
    async sendMint(provider: ContractProvider, via: Sender, value: bigint, opts: {
        queryId?: bigint;
        to: Address;
        content: Cell;
    }) {
        await provider.internal(via, {
            value,
            sendMode: SendMode.PAY_GAS_SEPARATELY,
            body: beginCell()
                .storeUint(1, 32)                // op = mint
                .storeUint(opts.queryId ?? 0, 64)
                .storeAddress(opts.to)
                .storeRef(opts.content)
                .endCell(),
        });
    }
}
