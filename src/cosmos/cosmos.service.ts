import {HttpException, HttpStatus, Injectable, Logger} from "@nestjs/common";
import {HttpService} from "@nestjs/axios";
import {firstValueFrom} from "rxjs";

@Injectable()
export class CosmosService {
    private readonly url = "https://sei-m.rpc.n0ok.net:443"

    constructor(private readonly httpService: HttpService) {
    }

    public async getBlockByHeight(height: number) {
        try {
            const res = await firstValueFrom(
                this.httpService.get(`${this.url}/block?height=${height}`),
            )

            if (res.data.error) {
                throw new HttpException('Block not found', HttpStatus.NOT_FOUND)
            }

            const block = res.data.block;
            const blockId = res.data.block_id;

            return {
                height: parseInt(block.header.height, 10),
                time: block.header.time,
                hash: blockId.hash,
                proposerAddress: block.header.proposer_address,
            }
        } catch (error) {
            throw new HttpException(
                error.response?.data?.error?.message || 'Failed to fetch cosmos block',
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    public async getTXByHash(hash: string) {
        try {
            const res = await firstValueFrom(
                this.httpService.get(`${this.url}/tx?hash=${hash}`),
            )

            if (res.data.error) {
                throw new HttpException('Transaction not found', HttpStatus.NOT_FOUND)
            }

            const resBlock = await firstValueFrom(
                this.httpService.get(`${this.url}/block?height=${res.data.height}`),
            )

            if (resBlock.data.error) {
                throw new HttpException('Block not found', HttpStatus.NOT_FOUND)
            }

            const txResult = res.data.tx_result

            return {
                hash: res.data.hash,
                height: res.data.height,
                time: resBlock.headers.time,
                gasUsed: txResult.gas_used,
                gasWanted: txResult.gas_wanted,
                fee: this.getFee(txResult.events),
                sender: txResult.evm_tx_info?.senderAddress,
            }
        } catch (error) {
            throw new HttpException(
                error.response?.data?.error?.message || 'Failed to fetch cosmos transaction',
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    private decodeBase64(base64: string): string {
        return Buffer.from(base64, 'base64').toString('utf-8')
    }

    private getFee(events: any[]) {
        const event = events.find(e => e.type === 'coin_spent')
        if (!event) return null

        const amountAttr = event.attributes.find(attr => Buffer.from(attr.key, 'base64').toString() === 'amount')
        return amountAttr ? this.decodeBase64(amountAttr.value) : null
    }
}