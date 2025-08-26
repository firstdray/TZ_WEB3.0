import {HttpException, HttpStatus, Injectable, Logger} from "@nestjs/common";
import {HttpService} from "@nestjs/axios";
import {firstValueFrom} from "rxjs";

@Injectable()
export class EvmService {
    private readonly rpcUrl = 'https://sei-evm-rpc.publicnode.com'

    constructor(private readonly httpService: HttpService) {
    }

    public async getBlockByHeight(height: number) {
        try {
            const res = await firstValueFrom(
                this.httpService.post(
                    this.rpcUrl,
                    {
                        jsonrpc: '2.0',
                        method: 'eth_getBlockByNumber',
                        params: [`0x${height.toString(16)}`, false],
                        id: 1,
                    }
                )
            );

            if (res.data.error) {
                throw new HttpException(res.data.error.message, HttpStatus.BAD_REQUEST);
            }

            const block = res.data.result;
            if (!block) {
                throw new HttpException('Block not found', HttpStatus.NOT_FOUND);

            }

            return {
                height: parseInt(block.number, 16),
                hash: block.hash,
                parentHash: block.parentHash,
                gasLimit: parseInt(block.gasLimit, 16),
                gasUsed: parseInt(block.gasUsed, 16),
                size: parseInt(block.size, 16),
            };
        } catch (error) {
            throw new HttpException(
                error.response?.data?.error?.message || 'Failed to fetch block',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    public async getTXByHash(hash: string) {
        try {
            const res = await firstValueFrom(
                this.httpService.post(this.rpcUrl, {
                    id: 1,
                    jsonrpc: "2.0",
                    method: "eth_getTransactionByHash",
                    params: [hash]
                })
            )

            if (res.data.error) {
                new HttpException(res.data.error.message, HttpStatus.BAD_REQUEST);
            }

            const tx = res.data.result;
            if (!tx) {
                new HttpException('Transaction not found', HttpStatus.NOT_FOUND);
            }

            return {
                hash: tx.hash,
                to: tx.to,
                from: tx.from,
                value: tx.value,
                input: tx.input,
                maxFeePerGas: tx.maxFeePerGas,
                maxPriorityFeePerGas: tx.maxPriorityFeePerGas,
                gasPrice: tx.gasPrice
            }
        } catch (error) {
            throw new HttpException(
                error.response?.data?.error?.message || 'Failed to fetch transaction',
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }
}