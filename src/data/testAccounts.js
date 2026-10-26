// Temporary frontend identities. Replace with authenticated account assignments later.
export const testPassword = 'Scintillate2026!'
export const testAccounts = [
 {email:'projecthead@example.com',actor:1,role:'Project Head'},
 {email:'treasurer@example.com',actor:1,role:'OTREAS Member'},
 {email:'president@example.com',actor:2,role:'President',approverRole:'president'},
 {email:'ivp@example.com',actor:2,role:'Internal Vice President',approverRole:'internalVicePresident'},
 {email:'secretary@example.com',actor:3,role:'Secretary',approverRole:'secretary'},
 {email:'assistantsecretary@example.com',actor:3,role:'Assistant Secretary',approverRole:'assistantSecretary'}
]
export function resolveTestAccount(email,password){
 if(password!==testPassword)return null
 return testAccounts.find(account=>account.email===email.trim().toLowerCase())||null
}
