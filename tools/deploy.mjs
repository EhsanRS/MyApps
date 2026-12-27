import {configure,wrangler} from './cloud.mjs'
configure(true)
const flags=['--config','wrangler.local.json']
wrangler(['d1','execute','DB','--remote','--file=schema.sql','--yes',...flags])
wrangler(['deploy',...flags])
