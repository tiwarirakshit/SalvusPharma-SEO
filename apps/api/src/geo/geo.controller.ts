import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../core/prisma.service';
import { mapProduct, productInclude } from '../core/mappers';

@ApiTags('locations')
@Controller('locations')
export class GeoController {
  constructor(private prisma: PrismaService) {}

  @Get('states')
  async states() {
    const rows = await this.prisma.state.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { districts: true } } } });
    return rows.map((s) => ({ id: s.id, slug: s.slug, name: s.name, districtCount: s._count.districts }));
  }

  @Get('states/:state')
  async state(@Param('state') slug: string) {
    const s = await this.prisma.state.findUnique({ where: { slug }, include: { districts: { orderBy: { name: 'asc' } } } });
    if (!s) throw new NotFoundException('State not found');
    return { id: s.id, slug: s.slug, name: s.name, intro: s.intro, districts: s.districts.map((d) => ({ id: d.id, slug: d.slug, name: d.name })) };
  }

  @Get(':state/:district')
  async district(@Param('state') stateSlug: string, @Param('district') districtSlug: string) {
    const d = await this.prisma.district.findFirst({
      where: { slug: districtSlug, state: { slug: stateSlug } },
      include: { state: true, cities: { orderBy: { name: 'asc' } } },
    });
    if (!d) throw new NotFoundException('District not found');
    // deterministic featured products per district (stable rotation, varies between districts)
    const all = await this.prisma.product.findMany({ where: { published: true }, include: productInclude, orderBy: { name: 'asc' } });
    const seed = [...d.slug].reduce((a, c) => a + c.charCodeAt(0), 0);
    const featured = all.length ? Array.from({ length: Math.min(6, all.length) }, (_, i) => all[(seed + i * 7) % all.length]) : [];
    const uniq = [...new Map(featured.map((p) => [p.id, p])).values()];
    return {
      state: { slug: d.state.slug, name: d.state.name },
      district: {
        id: d.id,
        slug: d.slug,
        name: d.name,
        intro: d.intro,
        availability: d.availability,
        faq: (d.faq as unknown as { q: string; a: string }[]) || [],
        cities: d.cities.map((c) => ({ slug: c.slug, name: c.name })),
      },
      featuredProducts: uniq.map(mapProduct),
    };
  }
}
