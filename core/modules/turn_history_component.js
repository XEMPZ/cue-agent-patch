function TurnHistorySteps({turnId,turnUserMsgId}){
  var sessionId=(0,V.useAppSelector)(X.sessionsSlice.selectors.currentSessionId);
  var turnInfo=(0,V.useAppSelector)(function(state){
    return turnUserMsgId?__getCueTrailingTurnInfo(sH.M.selectors.selectAllEvents(state),turnUserMsgId):__cueMissingUserMessage;
  });

  var sKey=__getTurnKey(sessionId,turnUserMsgId);
  var liveVersion=__getCueLiveVersion(sKey);

  var stepList=(0,eO.useMemo)(function(){
    if(!turnUserMsgId||turnInfo.userIndex<0)return[];
    var liveSteps=__loadTurnLiveSteps(sKey);
    if(!turnInfo.isCascadeTurn&&turnInfo.hasRenderableReply&&!turnInfo.hasTrailingSteps&&(!liveSteps||!liveSteps.length)){
      return[];
    }
    var opts;
    if(turnInfo.isCascadeTurn&&!turnInfo.hasRenderableReply){
      opts={settled:!!turnInfo.isSettled};
    }else if(turnInfo.hasRenderableReply){
      opts={
        settled:!!turnInfo.isSettled,
        matchAnchorId:turnInfo.lastReplyId||turnUserMsgId,
        minTs:turnInfo.lastReplyTs,
        includeUnscopedLive:!1
      };
    }else{
      opts={
        settled:!!turnInfo.isSettled,
        matchAnchorId:turnUserMsgId,
        includeUnscopedLive:!0
      };
    }
    return __buildCueStepsFromEvents(turnInfo.events,liveSteps,opts);
  },[turnInfo,turnUserMsgId,sKey,liveVersion]);

  var handleExportFull=(0,eO.useCallback)(function(){
    var allEvts=sH.M.selectors.selectAllEvents(V.store.getState());
    __exportFullTurnByUserMsgId(sessionId,allEvts,turnUserMsgId,turnInfo.events,"Turn_"+(turnId||turnUserMsgId||"history"));
  },[sessionId,turnId,turnUserMsgId,turnInfo]);

  if(!stepList||!stepList.length)return null;

  return (0,P.jsx)("div",{
    className:"px-4 py-1.5 mt-1 mb-1 w-full max-w-[800px]",
    children:(0,P.jsx)(__CueCollapsibleStepDrawer,{
      title:turnInfo.isCascadeTurn?"执行步骤记录 (历史轮次)":"执行步骤记录 (未归档尾段)",
      steps:stepList,
      settled:!!turnInfo.isSettled,
      defaultExpanded:!1,
      exportTitle:"Turn_"+(turnId||turnUserMsgId||"history"),
      onExportFull:handleExportFull
    })
  });
}

TurnHistorySteps=eO.memo(TurnHistorySteps);
