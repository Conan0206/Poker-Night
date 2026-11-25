export function captureStandings(room){
 const prior=room.mode==='tournament'?room.standings?.players||[]:[];
 const eliminated=new Map(prior.filter(p=>p.eliminated).map(p=>[p.id,p]));
 const previous=new Map(prior.map(p=>[p.id,p]));
 const players=room.players.map(p=>{
  const before=previous.get(p.id),tournamentEntrant=room.mode==='tournament'&&(before?.tournamentEntrant||!p.spectating&&!p.kicked);
  return {id:p.id,name:p.name,avatar:p.avatar,bot:!!p.bot,spectating:!!p.spectating,kicked:!!p.kicked,chips:p.chips,eliminations:p.eliminations||0,tournamentEntrant,eliminated:room.mode==='tournament'&&tournamentEntrant&&(eliminated.has(p.id)||!!p.inHand&&!p.kicked&&!p.spectating&&p.chips===0),finishRank:before?.finishRank,stats:{hands:p.stats?.hands||0}};
 });
 // Keep final results even after a busted entrant leaves the room.
 const present=new Set(players.map(p=>p.id));for(const [id,p] of eliminated)if(!present.has(id))players.push({...p});
 const fieldSize=room.mode==='tournament'?Math.max(room.standings?.fieldSize||0,players.filter(p=>p.tournamentEntrant).length):0;
 const alreadyRanked=players.filter(p=>p.eliminated&&p.finishRank).length;
 const newBusts=players.filter(p=>p.eliminated&&!p.finishRank).sort((a,b)=>room.players.findIndex(q=>q.id===a.id)-room.players.findIndex(q=>q.id===b.id));
 newBusts.forEach((p,index)=>p.finishRank=Math.max(1,fieldSize-alreadyRanked-index));
 room.standings={big:room.big,fieldSize,players};return room.standings;
}
