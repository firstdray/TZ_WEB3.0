import {Controller, Get, Param, ParseIntPipe, UsePipes} from "@nestjs/common";
import {CosmosService} from "./cosmos.service";

@Controller('cosmos')
export class CosmosController {
    constructor(private readonly cosmosService: CosmosService) {
    }

    @Get('block/:height')
    @UsePipes(ParseIntPipe)
    async getCosmosBlock(@Param('height') height: number) {
        return await this.cosmosService.getBlockByHeight(height);
    }

    @Get('transactions/:hash')
    async getCosmosTransaction(@Param('hash') hash: string) {
        return await this.cosmosService.getTXByHash(hash);
    }
}