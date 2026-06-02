"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = __importDefault(require("./src/models/User"));
dotenv_1.default.config();
const testLogin = async () => {
    try {
        await mongoose_1.default.connect(process.env.MONGO_URI);
        console.log('Connected to DB');
        const email = 'admin@bamsstudyhub.com';
        const password = 'admin123';
        const user = await User_1.default.findOne({ email });
        console.log('User found:', user ? 'Yes' : 'No');
        if (user) {
            console.log('User Role:', user.role);
            const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
            console.log('Password match:', isMatch ? 'Yes' : 'No');
        }
        process.exit();
    }
    catch (err) {
        console.error(err);
        process.exit(1);
    }
};
testLogin();
//# sourceMappingURL=test_login.js.map