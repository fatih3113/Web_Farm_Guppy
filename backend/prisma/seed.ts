import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding GuppyHub database...');

  // 1. Seed Protected Admin Account
  const adminPasswordHash = await bcrypt.hash('AdminGuppyHub2026!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@guppyhub.id' },
    update: {},
    create: {
      email: 'admin@guppyhub.id',
      passwordHash: adminPasswordHash,
      fullName: 'Chief Guppy Breeder & Admin',
      phoneNumber: '081234567890',
      role: Role.ADMIN,
    },
  });
  console.log(`Admin account initialized: ${admin.email}`);

  // 2. Seed Demo Customer Account
  const customerPasswordHash = await bcrypt.hash('Customer2026!', 12);
  const customer = await prisma.user.upsert({
    where: { email: 'budi@example.com' },
    update: {},
    create: {
      email: 'budi@example.com',
      passwordHash: customerPasswordHash,
      fullName: 'Budi Santoso (Aquarist)',
      phoneNumber: '081987654321',
      role: Role.CUSTOMER,
    },
  });
  console.log(`Demo customer account initialized: ${customer.email}`);

  // 3. Seed Categories
  const categoriesData = [
    { name: 'Albino Series', slug: 'albino-series', description: 'Guppy dengan genetik albino mata merah (RRE) berkualitas tinggi' },
    { name: 'Moscow Series', slug: 'moscow-series', description: 'Guppy berkarakter warna solid gelap elegan dari strain Moscow' },
    { name: 'Big Ear / Dumbo', slug: 'dumbo-ear-series', description: 'Guppy dengan sirip pectoral lebar menyerupai telinga gajah' },
    { name: 'Grass & Mosaic', slug: 'grass-mosaic-series', description: 'Corak ekor bintik halus rumput dan pola mozaik artistik' },
    { name: 'Swordtail Series', slug: 'swordtail-series', description: 'Bentuk ekor pedang runcing elegan (Single/Double Sword)' },
  ];

  for (const cat of categoriesData) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log('Categories seeded.');

  const albinoCat = await prisma.category.findUnique({ where: { slug: 'albino-series' } });
  const moscowCat = await prisma.category.findUnique({ where: { slug: 'moscow-series' } });
  const dumboCat = await prisma.category.findUnique({ where: { slug: 'dumbo-ear-series' } });
  const grassCat = await prisma.category.findUnique({ where: { slug: 'grass-mosaic-series' } });

  // 4. Seed Premium Guppy Products
  const products = [
    {
      categoryId: albinoCat!.id,
      name: 'Albino Full Red (AFR) Champion Grade Trio',
      slug: 'albino-full-red-champion-trio',
      strain: 'Albino Full Red (AFR)',
      gender: 'Trio (1 Jantan + 2 Betina)',
      age: '3.5 Bulan',
      condition: 'Karantina Tuntas, Sangat Aktif, Merah Solid Merata',
      price: 350000,
      stock: 8,
      isUniqueIndividual: false,
      description: 'Strain murni Albino Full Red grade kontes. Warna merah solid menyelimuti hingga pangkal kepala dan pangkal sirip dorsal. Cocok untuk indukan farm.',
      careInfo: 'pH 7.0 - 7.5, Suhu 25-27°C, Pakan: Artemia & Pelet Protein Tinggi (45%+)',
      shippingInfo: 'Dikemas dengan oksigen medis murni dan box styrofoam berlapis.',
      images: [
        'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1544943910-4c1dc44a0eb5?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      categoryId: moscowCat!.id,
      name: 'Blue Moscow Show Quality Pair',
      slug: 'blue-moscow-show-pair',
      strain: 'Blue Moscow',
      gender: 'Pair (1 Jantan + 1 Betina)',
      age: '4 Bulan',
      condition: 'Sirip Lebar Sempurna, Kilau Biru Metalik Tegas',
      price: 280000,
      stock: 12,
      isUniqueIndividual: false,
      description: 'Blue Moscow dengan sirip delta lebar dan gradasi metalik biru gelap keunguan saat terpapar cahaya. Garis keturunan stabil.',
      careInfo: 'pH 6.8 - 7.4, Filtrasi lembut dengan spons filter.',
      shippingInfo: 'Garansi DOA (Dead on Arrival) 100% dengan video unboxing.',
      images: [
        'https://images.unsplash.com/photo-1535591273668-578e31182c4f?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      categoryId: dumboCat!.id,
      name: 'Dumbo Ear Platinum Red Tail (Single Male Alpha)',
      slug: 'dumbo-ear-platinum-red-alpha',
      strain: 'Dumbo Ear Platinum Red',
      gender: 'Single Male (Individu Pilihan)',
      age: '3 Bulan',
      condition: 'Spesimen Unik Koleksi Eksklusif',
      price: 195000,
      stock: 1,
      isUniqueIndividual: true, // Unique single individual
      description: 'Individu unik jantan alpha dengan telinga sirip renang sangat lebar berwarna platinum keperakan kontras dengan ekor merah menyala.',
      careInfo: 'Wadah soliter atau aquascape tenang.',
      shippingInfo: 'Single pack khusus per botol oksigen tersendiri.',
      images: [
        'https://images.unsplash.com/photo-1520333789090-1afc82db536a?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      categoryId: grassCat!.id,
      name: 'Blue Grass High Fin Pair',
      slug: 'blue-grass-high-fin-pair',
      strain: 'Blue Grass',
      gender: 'Pair (1 Jantan + 1 Betina)',
      age: '3.5 Bulan',
      condition: 'Pola Bintik Rapat Simetris, Ekor Lebar',
      price: 320000,
      stock: 6,
      isUniqueIndividual: false,
      description: 'Pola grass dot biru halus pada sirip caudal yang sangat rapi dan proporsional. High fin dorsal menjulang tinggi.',
      careInfo: 'Pakan hidup berkala untuk menjaga ketajaman corak bintik.',
      shippingInfo: 'Styrofoam tebal 3cm berstandar ekspor.',
      images: [
        'https://images.unsplash.com/photo-1544943910-4c1dc44a0eb5?auto=format&fit=crop&w=800&q=80',
      ],
    },
  ];

  for (const prod of products) {
    const { images, ...data } = prod;
    const created = await prisma.product.upsert({
      where: { slug: data.slug },
      update: {},
      create: data,
    });

    for (let i = 0; i < images.length; i++) {
      await prisma.productImage.create({
        data: {
          productId: created.id,
          imageUrl: images[i],
          isPrimary: i === 0,
          order: i,
        },
      });
    }
  }
  console.log('Products seeded.');

  // 5. Seed Live Fish Shipping Methods & Zones
  await prisma.shippingMethod.upsert({
    where: { code: 'LIVE_EXPRESS_ONS' },
    update: {},
    create: {
      code: 'LIVE_EXPRESS_ONS',
      name: 'Live Fish Over Night Service (ONS)',
      courier: 'TIKI ONS / JNE YES Khusus Hewan Hidup',
      description: 'Pengiriman 1 hari sampai khusus fauna hidup dengan surat karantina.',
      isActive: true,
    },
  });

  await prisma.shippingMethod.upsert({
    where: { code: 'RAIL_CARGO_EXPRESS' },
    update: {},
    create: {
      code: 'RAIL_CARGO_EXPRESS',
      name: 'Kereta Cepat Live Flora Fauna (KIB / Herona)',
      courier: 'KIB Cepat Stasiun ke Stasiun',
      description: 'Pengiriman sameday / 1 hari pulau Jawa via kereta api.',
      isActive: true,
    },
  });

  const zones = [
    { province: 'DKI Jakarta', city: 'Jakarta Selatan', isAllowed: true, baseCost: 25000, minDays: 1, maxDays: 1 },
    { province: 'DKI Jakarta', city: 'Jakarta Pusat', isAllowed: true, baseCost: 25000, minDays: 1, maxDays: 1 },
    { province: 'Jawa Barat', city: 'Bandung', isAllowed: true, baseCost: 30000, minDays: 1, maxDays: 2 },
    { province: 'Jawa Barat', city: 'Bogor', isAllowed: true, baseCost: 28000, minDays: 1, maxDays: 2 },
    { province: 'Jawa Timur', city: 'Surabaya', isAllowed: true, baseCost: 35000, minDays: 1, maxDays: 2 },
    { province: 'DI Yogyakarta', city: 'Yogyakarta', isAllowed: true, baseCost: 32000, minDays: 1, maxDays: 2 },
    { province: 'Papua Barat', city: 'Manokwari', isAllowed: false, baseCost: 150000, minDays: 4, maxDays: 7, guaranteeNote: 'Waktu tempuh melebihi 72 jam oksigen' },
  ];

  for (const z of zones) {
    await prisma.shippingZone.upsert({
      where: { province_city: { province: z.province, city: z.city } },
      update: {},
      create: z,
    });
  }
  console.log('Shipping zones and methods seeded.');
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
