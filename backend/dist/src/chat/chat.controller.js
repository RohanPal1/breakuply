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
exports.ChatController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const chat_service_1 = require("./chat.service");
class ConnectDto {
    message;
}
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConnectDto.prototype, "message", void 0);
class RespondDto {
    accept;
}
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RespondDto.prototype, "accept", void 0);
let ChatController = class ChatController {
    chatService;
    constructor(chatService) {
        this.chatService = chatService;
    }
    sendRequest(req, receiverId, dto) {
        return this.chatService.sendConnectionRequest(req.user.userId, receiverId, dto.message);
    }
    removeConnection(req, targetUserId) {
        return this.chatService.removeConnection(req.user.userId, targetUserId);
    }
    respond(req, connectionId, dto) {
        return this.chatService.respondToConnection(req.user.userId, connectionId, dto.accept);
    }
    getPending(req) {
        return this.chatService.getPendingRequests(req.user.userId);
    }
    getSent(req) {
        return this.chatService.getSentRequests(req.user.userId);
    }
    getConversations(req) {
        return this.chatService.getConversations(req.user.userId);
    }
    getMessages(req, conversationId) {
        return this.chatService.getMessages(req.user.userId, conversationId);
    }
    getUnreadCount(req) {
        return this.chatService.getUnreadCount(req.user.userId);
    }
    markRead(req, conversationId) {
        return this.chatService.markConversationRead(req.user.userId, conversationId);
    }
    getNotes() {
        return this.chatService.getNotes();
    }
    upsertNote(req, body) {
        return this.chatService.upsertNote(req.user.userId, body.content);
    }
};
exports.ChatController = ChatController;
__decorate([
    (0, common_1.Post)('connect/:receiverId'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('receiverId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, ConnectDto]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "sendRequest", null);
__decorate([
    (0, common_1.Delete)('connect/:targetUserId'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('targetUserId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "removeConnection", null);
__decorate([
    (0, common_1.Post)('connections/:connectionId/respond'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('connectionId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, RespondDto]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "respond", null);
__decorate([
    (0, common_1.Get)('connections/pending'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "getPending", null);
__decorate([
    (0, common_1.Get)('connections/sent'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "getSent", null);
__decorate([
    (0, common_1.Get)('conversations'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "getConversations", null);
__decorate([
    (0, common_1.Get)('conversations/:conversationId/messages'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('conversationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "getMessages", null);
__decorate([
    (0, common_1.Get)('unread-count'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "getUnreadCount", null);
__decorate([
    (0, common_1.Post)('conversations/:conversationId/read'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('conversationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "markRead", null);
__decorate([
    (0, common_1.Get)('notes'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "getNotes", null);
__decorate([
    (0, common_1.Post)('notes'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "upsertNote", null);
exports.ChatController = ChatController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('chat'),
    __metadata("design:paramtypes", [chat_service_1.ChatService])
], ChatController);
//# sourceMappingURL=chat.controller.js.map