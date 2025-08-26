import {Controller, Get, Param, ParseIntPipe, UsePipes} from "@nestjs/common";
import {EvmService} from "./evm.service";

@Controller('evm')
export class EvmController {
    constructor(private readonly evmService: EvmService) {}

    @Get('block/:height')
    @UsePipes(ParseIntPipe)
    async getBlock(@Param('height') height: number) {
        return await this.evmService.getBlockByHeight(height);
    }

    @Get('transactions/:hash')
    async getTransaction(@Param('hash') hash: string) {
        return await this.evmService.getTXByHash(hash);
    }
}