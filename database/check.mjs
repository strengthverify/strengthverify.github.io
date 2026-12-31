import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db = new PGlite()
await db.exec(readFileSync(new URL('./001_strengthverify.sql', import.meta.url),'utf8'))
const run = async (role,sql) => {
 await db.exec('SET ROLE sv_'+role)
 try { return (await db.query(sql)).rows } finally {await db.exec('RESET ROLE')}
}
const deny = async (r,q,code='42501')=> assert.rejects(run(r,q),{code})
const inbox='sv_private.enquiries', rev='sv_private.revisions', pub='sv_private.published'
const insert = "INSERT INTO "+inbox+" (category,contact_name,organisation,email,message,notice_version,consent,delete_after) VALUES ('clinic','Example','Demo','test@example.invalid','Example only','test',true,now()+interval '1 day')"
await run('intake',insert)
await deny('intake',insert.replace('true','false'),'23514')
await deny('intake',insert.replace('clinic','patient'),'23514')
await deny('intake','SELECT * FROM '+inbox)
await deny('reader','SELECT * FROM '+inbox)
await deny('editor','SELECT * FROM '+inbox)
await run('inbox',"UPDATE "+inbox+" SET status='replied'")
await deny('inbox',"UPDATE "+inbox+" SET email='x@y.de'")
await run('retention','DELETE FROM '+inbox+' WHERE delete_after <= now()')
assert.equal((await run('inbox','SELECT status FROM '+inbox))[0].status,'replied')
await db.exec("UPDATE "+inbox+" SET created_at=now()-interval '2 days',delete_after=now()-interval '1 day'")
assert.equal((await run('inbox','SELECT * FROM '+inbox)).length,0)
await run('retention','DELETE FROM '+inbox+' WHERE delete_after <= now()')
assert.equal((await db.query('SELECT * FROM '+inbox)).rows.length,0)
const [draft]=await run('editor',"INSERT INTO "+rev+" (slug,locale,title,body) VALUES ('notice','en','Demo','Public text') RETURNING id")
const read='SELECT title,body FROM '+rev
assert.equal((await run('reader',read)).length,0)
const publish="INSERT INTO "+pub+" VALUES ('notice','en','"+draft.id+"')"
await deny('editor',publish)
await deny('publisher',publish.replace("'en'","'de'"),'23503')
await run('publisher',publish)
assert.equal((await run('reader',read))[0].body,'Public text')
await deny('reader','SELECT created_by FROM '+rev)
await run('publisher','DELETE FROM '+pub)
assert.equal((await run('reader',read)).length,0)
await db.close()
console.log('PASS: consent, categories, separate inbox and intake, expiry, drafts, publishing, language, unpublishing and author privacy')
