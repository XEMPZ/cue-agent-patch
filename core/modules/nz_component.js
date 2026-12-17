function Nz({event:e}){
  var thought=e&&e.thought?e.thought:"";
  var content=e?e.content:void 0;
  var msgId=e&&e.id!=null?e.id:null;
  var msgTs=e&&Number.isFinite(e.timestamp)?e.timestamp:Infinity;
  var _think=(0,eO.useState)(!1);
  var r=_think[0];
  var i=_think[1];
  var sessionId=(0,V.useAppSelector)(X.sessionsSlice.selectors.currentSessionId);
  var deltaRange=(0,V.useAppSelector)(function(state){
    return msgId?__getCueDeltaEventsBeforeMessage(sH.M.selectors.selectAllEvents(state),msgId):__cueMissingBeforeMessage;
  });
  var hasContent=!!(typeof content==="string"?content.trim():content)||!!(e&&e.form)||(Array.isArray(e&&e.contents)&&e.contents.length>0);
  var a=!!(thought&&!content);
  var n=(0,eO.useMemo)(function(){return[NT.create(a)];},[a]);
  var o=(0,eu.w)(function(){i(!r);});

  return (0,P.jsxs)("div",{
    className:"flex flex-col gap-2 mb-1",
    children:[
      thought&&(0,P.jsxs)("div",{
        className:"flex flex-col gap-2",
        children:[
          (0,P.jsxs)("div",{
            className:(0,G.cn)("flex items-center gap-1 clickable hover:opacity-85","clickable w-max max-w-full"),
            onClick:o,
            children:[
              (0,P.jsx)("div",{
                className:(0,G.cn)("text-base overflow-hidden relative",a?"animate-shimmer text-transparent":"text-[var(--text-secondary)]"),
                style:a?{background:"var(--background-thinking)",backgroundClip:"text",backgroundSize:"250% 100%",contain:"paint"}:void 0,
                children:Z.I.t("Thinking process")
              }),
              (0,P.jsx)("div",{
                className:"flex items-center justify-center",
                children:(0,P.jsx)(ty.default,{
                  size:16,
                  color:"var(--icon-tertiary)",
                  className:(0,G.cn)("transition-transform duration-300 mt-[4px]",r&&"rotate-180")
                })
              })
            ]
          }),
          (0,P.jsx)(os.N,{
            initial:!1,
            children:r&&(0,P.jsx)(rr.PY1.div,{
              initial:{height:0,opacity:0},
              animate:{height:"auto",opacity:1},
              exit:{height:0,opacity:0},
              transition:{duration:.2,ease:"easeInOut"},
              className:"overflow-hidden",
              children:(0,P.jsx)(iU.h,{
                content:thought,
                components:NH,
                rehypePlugins:n,
                disableBlockSplit:!0,
                className:"max-w-[568px]"
              })
            })
          })
        ]
      }),
      (0,P.jsx)(__CueNzStepsCard,{
        deltaRange:deltaRange,
        msgId:msgId,
        msgTs:msgTs,
        hasContent:hasContent,
        sessionId:sessionId
      })
    ]
  });
}

var __CueNzStepsCard=eO.memo(function CueNzStepsCard(props){
  var deltaRange=props.deltaRange;
  var msgId=props.msgId;
  var msgTs=props.msgTs;
  var hasContent=props.hasContent;
  var sessionId=props.sessionId;

  var sKey=__getTurnKey(sessionId,deltaRange.userMsgId);
  var liveVersion=__getCueLiveVersion(sKey);

  var steps=(0,eO.useMemo)(function(){
    if(!msgId||deltaRange.messageIndex<0)return[];
    var liveSteps=__loadTurnLiveSteps(sKey);
    return __buildCueStepsFromEvents(deltaRange.events,liveSteps,{
      settled:hasContent,
      matchAnchorId:deltaRange.prevAnchorId,
      minTs:deltaRange.prevAnchorTimestamp,
      maxTs:msgTs,
      includeUnscopedLive:deltaRange.isFirstReplyInTurn
    });
  },[deltaRange,msgId,msgTs,hasContent,sKey,liveVersion]);

  var handleExportFull=(0,eO.useCallback)(function(){
    var allEvts=sH.M.selectors.selectAllEvents(V.store.getState());
    __exportFullTurnByUserMsgId(sessionId,allEvts,deltaRange.userMsgId,deltaRange.events,"Turn_"+(deltaRange.userMsgId||msgId||"full"));
  },[sessionId,deltaRange,msgId]);

  if(!steps||!steps.length)return null;

  return (0,P.jsx)(__CueCollapsibleStepDrawer,{
    title:"执行步骤",
    steps:steps,
    settled:hasContent,
    defaultExpanded:!1,
    exportTitle:"Step_"+(msgId||"current"),
    onExportFull:deltaRange.userMsgId?handleExportFull:null
  });
});

Nz=eO.memo(Nz);
