import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'backoffice.index': { paramsTuple?: []; params?: {} }
    'backoffice.users': { paramsTuple?: []; params?: {} }
    'backoffice.videos': { paramsTuple?: []; params?: {} }
    'videos.create': { paramsTuple?: []; params?: {} }
    'videos.store': { paramsTuple?: []; params?: {} }
    'videos.receipt': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'videos.file': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'videos.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'story.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'story.scenes.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'story.scenes.edit': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'story.scenes.update': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'story.choices.edit': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'story.choices.update': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'ai.story': { paramsTuple?: []; params?: {} }
    'ai.choices': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'home': { paramsTuple?: []; params?: {} }
    'stories.index': { paramsTuple?: []; params?: {} }
    'videos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'videos.stream': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'stories.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'new_account.store': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'profile.edit': { paramsTuple?: []; params?: {} }
    'profile.update': { paramsTuple?: []; params?: {} }
    'session.destroy': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'backoffice.index': { paramsTuple?: []; params?: {} }
    'backoffice.users': { paramsTuple?: []; params?: {} }
    'backoffice.videos': { paramsTuple?: []; params?: {} }
    'videos.create': { paramsTuple?: []; params?: {} }
    'videos.receipt': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'videos.file': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'story.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'story.scenes.edit': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'story.choices.edit': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'home': { paramsTuple?: []; params?: {} }
    'stories.index': { paramsTuple?: []; params?: {} }
    'videos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'videos.stream': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'stories.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'profile.edit': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'backoffice.index': { paramsTuple?: []; params?: {} }
    'backoffice.users': { paramsTuple?: []; params?: {} }
    'backoffice.videos': { paramsTuple?: []; params?: {} }
    'videos.create': { paramsTuple?: []; params?: {} }
    'videos.receipt': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'videos.file': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'story.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'story.scenes.edit': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'story.choices.edit': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'home': { paramsTuple?: []; params?: {} }
    'stories.index': { paramsTuple?: []; params?: {} }
    'videos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'videos.stream': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'stories.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'profile.show': { paramsTuple?: []; params?: {} }
    'profile.edit': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'videos.store': { paramsTuple?: []; params?: {} }
    'story.scenes.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'ai.story': { paramsTuple?: []; params?: {} }
    'ai.choices': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'new_account.store': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'session.destroy': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'videos.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PUT: {
    'story.scenes.update': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'story.choices.update': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'sceneId': ParamValue} }
    'profile.update': { paramsTuple?: []; params?: {} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}