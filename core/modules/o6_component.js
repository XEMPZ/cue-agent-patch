function O6({text:e,type:t,visible:s=!0,hidden:r=!1,isSubtask:i=!1,subtaskText:a,isDone:isDoneProp}){
  var n=(0,V.useAppSelector)(K.Z.selectTaskStatusReplyHeaderMeta);
  var o=(0,V.useAppSelector)(X.sessionsSlice.selectors.currentSessionId);
  var l=(0,V.useAppSelector)(function(st){return K.Z.selectSessionTargetBySessionId(st,o??"");});
  var c=(0,V.useAppSelector)(function(st){return K.Z.selectAgentAvatarPhase(st,o??"");});
  var latestTurn=(0,V.useAppSelector)(function(st){return __getCueLatestTurn(sH.M.selectors.selectAllEvents(st));});

  var rawText=(0,ed.W)(function(){
    return i&&l?.type==="agent"&&l.agent
      ?(a?.trim()||Z.I.t("Working"))
      :e?.trim()?e:l?.type==="agent"&&l.agent?Z.I.t("Thinking"):l?.type==="channel"?null:Z.I.t("{name} is thinking",{name:T.KR});
  });

  var maskedStatusText=(0,eO.useMemo)(function(){
    return rawText&&typeof rawText==="string"?__maskSensitive(rawText.trim()):"";
  },[rawText]);

  var latestUserId=latestTurn.userEvent&&latestTurn.userEvent.id?latestTurn.userEvent.id:null;
  var sKey=__getTurnKey(o,latestUserId);
  var anchorId=latestTurn.latestAnchorId||null;

  var _liveRev=(0,eO.useState)(0);
  var liveRev=_liveRev[0];
  var setLiveRev=_liveRev[1];

  var _exp=(0,eO.useState)(!1);
  var expanded=_exp[0];
  var setExpanded=_exp[1];

  (0,eO.useEffect)(function(){
    if(maskedStatusText&&!__isBoilerplateText(maskedStatusText)){
      if(__recordTurnLiveStep(sKey,maskedStatusText,null,anchorId)){
        setLiveRev(function(x){return x+1;});
      }
    }
  },[sKey,maskedStatusText,anchorId]);

  var liveVer=__getCueLiveVersion(sKey);

  var stepList=(0,eO.useMemo)(function(){
    var activeEvts=latestTurn.events||__cueEmptyEventList;
    var hasSubReplyAnchor=latestTurn.latestAnchorIndex>latestTurn.userIndex&&latestTurn.latestAnchorIndex>=0;
    if(hasSubReplyAnchor){
      var offset=latestTurn.latestAnchorIndex-(latestTurn.userIndex+1)+1;
      activeEvts=offset>0&&offset<activeEvts.length?activeEvts.slice(offset):offset>=activeEvts.length?__cueEmptyEventList:activeEvts;
    }
    var liveSteps=__loadTurnLiveSteps(sKey);
    var list=__buildCueStepsFromEvents(activeEvts,liveSteps,{
      settled:!!isDoneProp,
      matchAnchorId:anchorId,
      includeUnscopedLive:!hasSubReplyAnchor
    });
    if(maskedStatusText&&!__isBoilerplateText(maskedStatusText)){
      var found=!1;
      for(var idx=0;idx<list.length;idx++){
        if(list[idx].brief===maskedStatusText){found=!0;break;}
      }
      if(!found){
        list=list.concat([{
          id:"live_curr",
          type:"liveStatus",
          tool:"live",
          status:isDoneProp?"completed":"running",
          brief:maskedStatusText,
          description:"",
          specificOp:"",
          risk:null
        }]);
      }
    }
    return list;
  },[latestTurn,sKey,anchorId,maskedStatusText,isDoneProp,liveRev,liveVer]);

  var handleExportFull=(0,eO.useCallback)(function(ev){
    if(ev&&ev.stopPropagation)ev.stopPropagation();
    var allEvts=sH.M.selectors.selectAllEvents(V.store.getState());
    __exportFullTurnByUserMsgId(o,allEvts,latestUserId,latestTurn.events,"LiveTurn_"+(latestUserId||"current"));
  },[o,latestUserId,latestTurn]);

  if(r&&"agent"===t&&!i&&stepList.length===0)return null;

  if("agent"===t||stepList.length>0){
    var agentObj=l?.type==="agent"?l.agent:null;
    var isAg=!!agentObj;
    var avatarEl=agentObj?(0,P.jsx)("div",{
      className:"relative shrink-0 size-6",
      children:(0,P.jsx)(s4,{
        surface:"reply",
        sessionId:o??void 0,
        phase:s&&(i||"responding"===c)?"responding":"off",
        icon:agentObj.icon,
        iconType:agentObj.iconType,
        size:isAg?24:32
      },o??agentObj.id)
    }):null;

    if(stepList.length<=1&&!isDoneProp&&!(stepList[0]&&stepList[0].specificOp)){
      return (0,P.jsx)(Ix,{
        qualityMode:n.qualityMode,
        hideHeader:n.hideHeader,
        children:(0,P.jsxs)("div",{
          className:(0,G.cn)("flex items-center gap-2",isAg&&"px-3"),
          children:[
            avatarEl,
            (0,P.jsx)("span",{
              style:{contain:"paint"},
              className:(0,G.cn)("shimmer-text-primary min-w-0 truncate",isAg?"text-[14px] leading-[20px]":"text-[16px] leading-[22px]"),
              children:(stepList[0]&&stepList[0].brief)||maskedStatusText||""
            })
          ]
        })
      });
    }

    var tailCount=Math.min(2,stepList.length);
    var previewStart=stepList.length-tailCount;
    var previewSteps=previewStart>0?stepList.slice(previewStart):stepList;
    var currentStep=stepList[stepList.length-1];

    return (0,P.jsx)(Ix,{
      qualityMode:n.qualityMode,
      hideHeader:n.hideHeader,
      children:(0,P.jsxs)("div",{
        style:{contain:"layout style"},
        className:"flex flex-col gap-1.5 w-full max-w-[850px] my-1.5 p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--background-menu-white)]/85 shadow-sm",
        children:[
          (0,P.jsxs)("div",{
            className:(0,G.cn)("flex items-center justify-between gap-2 select-none",expanded&&"pb-1.5 border-b border-[var(--border-subtle)]/50"),
            children:[
              (0,P.jsxs)("button",{
                type:"button",
                className:"flex items-center gap-2 flex-1 min-w-0 bg-transparent border-0 p-0 text-left cursor-pointer",
                onClick:function(){setExpanded(!expanded);},
                children:[
                  avatarEl,
                  (0,P.jsx)("span",{
                    style:!isDoneProp?{contain:"paint"}:void 0,
                    className:(0,G.cn)(
                      "text-[13px] font-semibold truncate flex-1 min-w-0",
                      !isDoneProp
                        ?"animate-live-status-shimmer text-transparent bg-clip-text bg-[linear-gradient(110deg,var(--text-primary),35%,var(--text-shining),50%,var(--text-primary),75%,var(--text-primary))] bg-[length:200%_100%]"
                        :"text-[var(--text-primary)]"
                    ),
                    children:currentStep?currentStep.brief:(isDoneProp?"执行步骤记录 (已完成)":"执行步骤与进展 (实时)")
                  }),
                  (0,P.jsx)("span",{
                    className:"px-1.5 py-0.2 text-[11px] rounded bg-[var(--fill-quaternary)] text-[var(--text-secondary)] font-mono shrink-0",
                    children:stepList.length+" 步"
                  }),
                  (0,P.jsx)("span",{
                    className:"text-[11px] text-[var(--text-tertiary)] shrink-0",
                    children:expanded?"收起 ▲":"展开全部 ▼"
                  })
                ]
              }),
              (0,P.jsxs)("div",{
                className:"flex items-center gap-1.5 shrink-0",
                children:[
                  !isDoneProp&&(0,P.jsx)("span",{
                    style:{contain:"paint"},
                    className:"text-[11px] text-[var(--function-brand)] font-medium",
                    children:"● 运行中"
                  }),
                  (0,P.jsx)("button",{
                    type:"button",
                    className:"px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--fill-quaternary)] hover:bg-[var(--fill-tertiary)] text-[var(--text-secondary)] transition-colors select-none cursor-pointer",
                    onClick:handleExportFull,
                    title:"导出所属整轮执行记录 (Markdown)",
                    children:"📥 整轮"
                  })
                ]
              })
            ]
          }),
          expanded
            ?(0,P.jsx)(__CueStepWindowedList,{steps:stepList,settled:!!isDoneProp})
            :(0,P.jsx)("div",{
              className:"flex flex-col gap-1 select-text",
              children:previewSteps.map(function(st,idx){
                var realIdx=previewStart+idx;
                return (0,P.jsx)(__CueStepRow,{
                  step:st,
                  index:realIdx,
                  settled:!!isDoneProp
                },st.id||("preview_"+realIdx));
              })
            })
        ]
      })
    });
  }

  return (0,P.jsx)(Ix,{
    qualityMode:n.qualityMode,
    hideHeader:n.hideHeader,
    children:(0,P.jsx)(am,{
      showBubble:!1,
      children:(0,P.jsxs)("div",{
        className:"flex items-center gap-1 text-[var(--text-tertiary)] text-sm",
        children:[
          (0,P.jsx)("span",{children:maskedStatusText||""}),
          (0,P.jsxs)("span",{
            className:"flex gap-1 relative top-[4px]",
            children:[
              (0,P.jsx)(O5,{delay:"0ms"}),
              (0,P.jsx)(O5,{delay:"200ms"}),
              (0,P.jsx)(O5,{delay:"400ms"})
            ]
          })
        ]
      })
    })
  });
}

O6=eO.memo(O6);
