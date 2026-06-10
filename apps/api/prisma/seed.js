import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
    await prisma.comment.deleteMany();
    await prisma.peak.deleteMany();
    await prisma.peak.createMany({
        data: [
            {
                name: "珠穆朗玛峰",
                lat: 27.9881,
                lon: 86.925,
                ele: 8848.86,
                intro: "珠穆朗玛峰（Mount Everest）位于喜马拉雅山脉，是地球上海拔最高的山峰。",
                imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Mount_Everest_as_seen_from_Drukair2_PLW_edit.jpg/640px-Mount_Everest_as_seen_from_Drukair2_PLW_edit.jpg",
                source: "seed"
            },
            {
                name: "乔戈里峰（K2）",
                lat: 35.8808,
                lon: 76.5158,
                ele: 8611,
                intro: "乔戈里峰（K2）位于喀喇昆仑山脉，是世界第二高峰，以攀登难度高著称。",
                imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/K2_2006b.jpg/640px-K2_2006b.jpg",
                source: "seed"
            },
            {
                name: "德纳里（Denali）",
                lat: 63.0695,
                lon: -151.0074,
                ele: 6190,
                intro: "德纳里位于阿拉斯加，是北美洲最高峰。",
                imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Denali_Mt_McKinley.jpg/640px-Denali_Mt_McKinley.jpg",
                source: "seed"
            },
            {
                name: "乞力马扎罗山",
                lat: -3.0674,
                lon: 37.3556,
                ele: 5895,
                intro: "乞力马扎罗山位于坦桑尼亚，是非洲最高峰。",
                imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Mount_Kilimanjaro.jpg/640px-Mount_Kilimanjaro.jpg",
                source: "seed"
            },
            {
                name: "阿空加瓜山",
                lat: -32.6532,
                lon: -70.0109,
                ele: 6961,
                intro: "阿空加瓜山位于安第斯山脉，是南美洲最高峰。",
                imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Aconcagua2016.jpg/640px-Aconcagua2016.jpg",
                source: "seed"
            },
            {
                name: "勃朗峰",
                lat: 45.8326,
                lon: 6.8652,
                ele: 4807.81,
                intro: "勃朗峰位于阿尔卑斯山脉，是西欧最高峰。",
                imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Mont_Blanc_from_Planpraz_station.jpg/640px-Mont_Blanc_from_Planpraz_station.jpg",
                source: "seed"
            }
        ]
    });
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
