"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
const SAMPLE_USERS = [
    {
        email: 'aarohi@example.com',
        displayName: 'Aarohi',
        city: 'Delhi',
        bio: 'Trying to focus on myself, explore new things, and meet positive people.',
        hobbies: ['Travel', 'Music', 'Books'],
        duration: '1-3 years',
        breakupReason: 'Long-distance',
        emotionalStage: 'Trying to move on',
        tags: ['Long-distance', 'Trying to move on'],
    },
    {
        email: 'kabir@example.com',
        displayName: 'Kabir',
        city: 'Bengaluru',
        bio: 'Into fitness, coffee, and honest conversations. Looking for supportive friends.',
        hobbies: ['Fitness', 'Music', 'Movies'],
        duration: '3+ years',
        breakupReason: 'Trust issues',
        emotionalStage: 'Rebuilding confidence',
        tags: ['Trust issues', 'Rebuilding confidence'],
    },
    {
        email: 'meera@example.com',
        displayName: 'Meera',
        city: 'Mumbai',
        bio: 'Learning to enjoy my own company again. Always up for a book or music chat.',
        hobbies: ['Books', 'Art', 'Cooking'],
        duration: '1-3 years',
        breakupReason: 'Communication problems',
        emotionalStage: 'Feeling lonely',
        tags: ['Communication problems', 'Feeling lonely'],
    },
    {
        email: 'rohan.demo@example.com',
        displayName: 'Rohan',
        city: 'Delhi',
        bio: 'Starting a new chapter. Happy to listen and share experiences.',
        hobbies: ['Travel', 'Fitness', 'Gaming'],
        duration: '1-3 years',
        breakupReason: 'Trust issues',
        emotionalStage: 'Trying to move on',
        tags: ['Trust issues', 'Trying to move on'],
    },
    {
        email: 'ananya@example.com',
        displayName: 'Ananya',
        city: 'Pune',
        bio: 'Taking things one day at a time. Love weekend walks and good playlists.',
        hobbies: ['Music', 'Travel', 'Movies'],
        duration: '< 1 year',
        breakupReason: 'Sudden breakup',
        emotionalStage: 'Ready for new friendships',
        tags: ['Sudden breakup', 'Ready for new friendships'],
    },
];
async function main() {
    const passwordHash = await bcrypt.hash('Password123!', 10);
    for (const u of SAMPLE_USERS) {
        await prisma.user.upsert({
            where: { email: u.email },
            update: {},
            create: {
                email: u.email,
                passwordHash,
                isAdultVerified: true,
                profile: {
                    create: {
                        displayName: u.displayName,
                        city: u.city,
                        bio: u.bio,
                        hobbies: u.hobbies,
                        showLocation: true,
                        connectionModes: [client_1.ConnectionMode.FRIENDSHIP, client_1.ConnectionMode.SUPPORT],
                    },
                },
                breakupProfile: {
                    create: {
                        duration: u.duration,
                        breakupReason: u.breakupReason,
                        emotionalStage: u.emotionalStage,
                        tags: u.tags,
                    },
                },
            },
        });
    }
    console.log('Seeded 5 sample Breakuply users.');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map