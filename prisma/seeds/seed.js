const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
    // Roles to seed
    // Roles to seed
    const company_roles = [
        { id: 1, name: "Owner" },
        { id: 2, name: "Admin" },
        { id: 3, name: "User" },

    ];

    const roles = [
        { id: 1, name: "View" },
        { id: 2, name: "Edit" },
        { id: 3, name: "Sign" },

    ];


    // Upsert roles
    for (const role of roles) {
        await prisma.departmentRole.upsert({
            where: { id: role.id },
            update: { name: role.name },
            create: role,
        });
    }

    // Company roles
    for (const role of company_roles) {
        await prisma.companyRole.upsert({
            where: { id: role.id },
            update: { name: role.name },
            create: role,
        });
    }


    console.log("🌱 Seeding completed.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
