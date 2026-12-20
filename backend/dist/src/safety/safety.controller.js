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
exports.SafetyController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const safety_service_1 = require("./safety.service");
class ReportDto {
    reason;
    details;
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ReportDto.prototype, "reason", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ReportDto.prototype, "details", void 0);
class FeedbackDto {
    category;
    message;
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], FeedbackDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(3),
    __metadata("design:type", String)
], FeedbackDto.prototype, "message", void 0);
let SafetyController = class SafetyController {
    safetyService;
    constructor(safetyService) {
        this.safetyService = safetyService;
    }
    blockUser(req, blockedId) {
        return this.safetyService.blockUser(req.user.userId, blockedId);
    }
    reportUser(req, reportedUserId, dto) {
        return this.safetyService.reportUser(req.user.userId, reportedUserId, dto.reason, dto.details);
    }
    submitFeedback(req, dto) {
        return this.safetyService.submitFeedback(req.user.userId, dto.category, dto.message);
    }
    getMyFeedback(req) {
        return this.safetyService.getMyFeedback(req.user.userId);
    }
    getAllReports() {
        return this.safetyService.getAllReports();
    }
    getAllFeedback() {
        return this.safetyService.getAllFeedback();
    }
};
exports.SafetyController = SafetyController;
__decorate([
    (0, common_1.Post)('block/:userId'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], SafetyController.prototype, "blockUser", null);
__decorate([
    (0, common_1.Post)('report/:userId'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, ReportDto]),
    __metadata("design:returntype", void 0)
], SafetyController.prototype, "reportUser", null);
__decorate([
    (0, common_1.Post)('feedback'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, FeedbackDto]),
    __metadata("design:returntype", void 0)
], SafetyController.prototype, "submitFeedback", null);
__decorate([
    (0, common_1.Get)('feedback'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SafetyController.prototype, "getMyFeedback", null);
__decorate([
    (0, common_1.Get)('admin/reports'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SafetyController.prototype, "getAllReports", null);
__decorate([
    (0, common_1.Get)('admin/feedback'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SafetyController.prototype, "getAllFeedback", null);
exports.SafetyController = SafetyController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('safety'),
    __metadata("design:paramtypes", [safety_service_1.SafetyService])
], SafetyController);
//# sourceMappingURL=safety.controller.js.map