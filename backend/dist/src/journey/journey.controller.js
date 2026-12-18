"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JourneyController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const journey_service_1 = require("./journey.service");
class LogMoodDto {
    mood;
    note;
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LogMoodDto.prototype, "mood", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], LogMoodDto.prototype, "note", void 0);
class CreateJournalDto {
    title;
    content;
}
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateJournalDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    __metadata("design:type", String)
], CreateJournalDto.prototype, "content", void 0);
let JourneyController = class JourneyController {
    journeyService;
    constructor(journeyService) {
        this.journeyService = journeyService;
    }
    logMood(req, dto) {
        return this.journeyService.logMood(req.user.userId, dto.mood, dto.note);
    }
    getMoods(req) {
        return this.journeyService.getMoods(req.user.userId);
    }
    createJournal(req, dto) {
        return this.journeyService.createJournal(req.user.userId, dto.content, dto.title);
    }
    getJournals(req) {
        return this.journeyService.getJournals(req.user.userId);
    }
};
exports.JourneyController = JourneyController;
__decorate([
    (0, common_1.Post)('mood'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, LogMoodDto]),
    __metadata("design:returntype", void 0)
], JourneyController.prototype, "logMood", null);
__decorate([
    (0, common_1.Get)('mood'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], JourneyController.prototype, "getMoods", null);
__decorate([
    (0, common_1.Post)('journal'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateJournalDto]),
    __metadata("design:returntype", void 0)
], JourneyController.prototype, "createJournal", null);
__decorate([
    (0, common_1.Get)('journal'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], JourneyController.prototype, "getJournals", null);
exports.JourneyController = JourneyController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('journey'),
    __metadata("design:paramtypes", [journey_service_1.JourneyService])
], JourneyController);
//# sourceMappingURL=journey.controller.js.map