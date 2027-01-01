export function command(input){
 const phrase=input.trim().toLowerCase().replace(/[.!?]+$/,'').replace(/^please /,'')
 const apps=new Map([['calculator','/calc'],['notepad','/notepad'],['file explorer','/explorer'],['character map','/charmap']])
 const launch=phrase.match(/^(?:open|launch|start) (.+)$/)
 if(launch&&apps.has(launch[1]))return apps.get(launch[1])
 const timer=phrase.match(/^(?:start|set) (?:a )?timer for (\d+|one|two|three|four|five|ten|fifteen|twenty|thirty) minutes?$/)
 if(timer)return '/timer '+({one:1,two:2,three:3,four:4,five:5,ten:10,fifteen:15,twenty:20,thirty:30}[timer[1]]||timer[1])
 if(phrase==='system status'||phrase==='show system status')return '/status'
 return input
}

export function spokenIntent(text){
 if(text.includes('\n'))return text
 const s=text.trim().replace(/^(?:(?:hey|hi|okay)(?:[, ]+(?:veyra|vera|kiro))?[,!. ]+)?(?:(?:can|could|would) you |please )*/i,'').replace(/[.!?]+$/,'')
 const pairs=[
 [/^(?:bring up|pull up|take me to|fire up|run the app|switch to) (.+)$/i,'Open $1'],
 [/^(?:look up|look for|find me|search for) (.+?) on (youtube|google|github|maps)$/i,'Search $2 for $1'],
 [/^(?:look up|look for|find me|search for) (.+)$/i,'Search web for $1'],
 [/^(?:what.s|what is|give me|read me|tell me) (?:the )?(?:latest )?(?:news|headlines) (?:about|on|for) (.+)$/i,'Latest news about $1'],
 [/^(?:show me|give me|tell me|what.s|what is) (?:my |the )?(?:system status|system load|computer status)$/i,'Show system status'],
 [/^(?:start|set) (?:a |an )?(\w+)[ -]minute timer$/i,'Set a timer for $1 minutes'],
 [/^(?:take a note|jot down|make a note of)[: ,]+(.+)$/i,'Write a note: $1'],
 [/^(?:go away|hide yourself|dismiss|standby)$/i,'stand by']
 ]
 for(const [pattern,result] of pairs)if(pattern.test(s))return s.replace(pattern,result)
 if(/^(?:open|launch|visit|go to|start|search)\s/i.test(s))return s
 return text
}

export function conversational(input){
 const text=input.toLowerCase().trim().replace(/^(?:(?:hey|hi|okay)(?:[, ]+(?:veyra|vera))?[,!. ]+)?(?:(?:can|could|would) you |please )*/,'')
 if(/\b(?:github|wikipedia|web|online|search|look up|open|browse|my screen|this window|excel|in word|document|spreadsheet|cell|launch|latest|today|current|news)\b/.test(text))return false
 return /^(?:what\b|what's\b|tell me\b|explain\b|make (?:it|that) (?:shorter|simpler|clearer)|summari[sz]e (?:this|that|it|those)|why\b|how\b|who\b|which\b|where\b|when\b|say that again|give me an example|help me understand)/.test(text)
}
