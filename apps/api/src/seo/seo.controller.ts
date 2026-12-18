import { Controller, Get, Header, NotFoundException, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SeoService, SITEMAP_NAMES } from './seo.service';

const XML = 'application/xml; charset=utf-8';
const TXT = 'text/plain; charset=utf-8';

@ApiTags('seo')
@Controller('seo')
export class SeoController {
  constructor(private seo: SeoService) {}

  @Get('redirects')
  redirects() {
    return this.seo.redirects();
  }

  @Get('sitemap/:name')
  @Header('Content-Type', XML)
  sitemap(@Param('name') name: string) {
    const n = name.replace(/\.xml$/, '');
    if (n !== 'index' && !(SITEMAP_NAMES as readonly string[]).includes(n)) throw new NotFoundException('Unknown sitemap');
    return this.seo.sitemap(n);
  }

  @Get('llms.txt')
  @Header('Content-Type', TXT)
  llms() {
    return this.seo.llms(false);
  }

  @Get('llms-full.txt')
  @Header('Content-Type', TXT)
  llmsFull() {
    return this.seo.llms(true);
  }

  @Get('robots.txt')
  @Header('Content-Type', TXT)
  robots() {
    return this.seo.robots();
  }
}
