import {reconcile} from './engines/plandiff.mjs'

export const limit = 2 * 1024 * 1024
const fieldLimit = 512 * 1024

export function decode(bytes) {
  return JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes))
}

const definitions = {
  plandiff: {
    description: 'Count conflicts between billing and app access CSV snapshots. Returns totals and reason counts only.',
    fields: {billing: 'CSV with customer_id,status', access: 'CSV with customer_id,access_status'},
    run({billing,access}) {
      const counts = {match:0, review:0, conflict:0}
      const reasons = Object.create(null)
      const rows = reconcile(billing,access)
      for (const {kind,title} of rows) {
        counts[kind]++
        reasons[title] = (reasons[title] || 0) + 1
      }
      return {total:rows.length, counts, reasons}
    }
  }
}

export const tools = Object.entries(definitions).map(([name,{description,fields,optional={}}])=>({
  name, description,
  inputSchema:{
    type:'object',
    properties:Object.fromEntries(Object.entries({...fields,...optional}).map(([key,description])=>
      [key,{type:'string',minLength:1,maxLength:fieldLimit,description}])),
    required:Object.keys(fields), additionalProperties:false
  },
  annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
}))

export const record = value => value !== null && typeof value==='object' && !Array.isArray(value)

export async function invoke(name,args) {
  const tool = tools.find(t=>t.name===name)
  if (!tool) throw new Error('Unknown tool. Choose plandiff.')
  const {required,properties} = tool.inputSchema
  if (!record(args) || required.some(k=>!Object.hasOwn(args,k)) ||
    Object.entries(args).some(([k,v])=>{
      if (!Object.hasOwn(properties,k)) return true
      if (v===undefined && !required.includes(k)) return false
      return typeof v!=='string' || !v.trim() || Buffer.byteLength(v)>fieldLimit ||
        v.length>properties[k].maxLength || /\p{Cs}/u.test(v)
    })) {
    throw new Error('Supply nonempty UTF-8 strings up to 512 KiB each. Required fields are '+required.join(', ')+'.')
  }
  // Never surface a parser exception containing submitted content to the client.
  try { return await definitions[name].run(args) }
  catch {
    throw new Error({
      plandiff:'Check CSV headers, customer IDs, amounts and row widths. See API.md.',
    }[name])
  }
}
