# Deploying Voice Coder

| Part | Folder | Hosted on | Credentials |
|---|---|---|---|
| Alexa skill backend | `VGMAlexa` + `VGMCore` | AWS Lambda `GameMakerAlexa` (us-east-1) | Lambda execution role (no keys) |
| Website, API, websocket | `VGMGame` | Azure App Service `GameMakerAlexa` (resource group `GameMakerAlexa`, subscription BizSpark), behind Cloudflare at voicecoder.net | Azure App Settings: `AWS_accessKeyId`, `AWS_secretAccessKey`, `AWS_region` (IAM user `vgm-web`) |
| Database | - | AWS DynamoDB table `VGM` (us-east-1), index `accessCode-index` | - |

Never commit keys. Local dev reads them from the root `.env` (see `.env.example`).
Build zips are gitignored; never commit them.

## AWS: credentials

1. IAM > Policies > Create policy > JSON: paste `iam-policy-vgm-dynamodb.json`. Name it `VGM-DynamoDB`.
2. Lambda role: Lambda > `GameMakerAlexa` > Configuration > Permissions > click the role name >
   Add permissions > Attach policies > `VGM-DynamoDB`.
3. Key for the Azure site and local dev: IAM > Users > Create user `vgm-web` (no console access) >
   attach `VGM-DynamoDB` > Security credentials > Create access key ("Application running outside AWS").
   Copy the ID and secret straight into Azure App Settings and your local `.env`.

## AWS Lambda (Alexa skill)

1. Lambda > `GameMakerAlexa` > Configuration > Environment variables: delete `AWS_accessKeyId`
   and `AWS_secretAccessKey` if present.
2. Runtime settings: if the runtime is an old Node.js (10/12/14/16/18/20), change it to Node.js 22.x.
   AWS blocks code uploads to retired runtimes. Handler stays `index.handler`.
3. Build the zip (from this `Deploy` folder):
   ```
   cd Deploy
   .\CreateAlexaZip7z.bat
   ```
   It refuses to build if a secret file is in `VGMAlexa`/`VGMCore`.
   Make sure `VGMAlexa/node_modules` and `VGMCore/node_modules` exist first (`npm install` in each).
4. Lambda > Code > Upload from > .zip file > `Deploy\CodeByVoice.zip` > Save.
5. Test tab: create a test event from `VGMAlexa/test/*.json` and run it, or say
   "Alexa, open Voice Coder". Check CloudWatch logs for `AccessDenied` errors.

## Azure (website)

1. Azure portal > search `GameMakerAlexa` > the App Service (not the Lambda; same name) > Settings > Environment variables
   (older portal: Configuration > Application settings).
2. Set `AWS_accessKeyId` and `AWS_secretAccessKey` to the new `vgm-web` key, `AWS_region` = `us-east-1`. Apply.
   The app restarts by itself and picks them up. No code upload is needed for a key change.
3. To deploy code changes: check Deployment Center to see how the app gets its code
   (Azure DevOps repo `origin`, VS Code Azure extension, or zip/FTP) and push or publish `VGMGame` that way.
4. Check voicecoder.net loads, enter an access code, and confirm the game data loads.
   Quick API check: `curl https://voicecoder.net/data/<ACCESSCODE>` should return the game JSON.

## Notes
- Lambda handler is callback-style (`Alexa.SkillBuilders.custom().lambda()`). Lambda's Node.js 24+
  runtimes drop callback handlers, so moving past Node.js 22 needs an ask-sdk update.
- Lambda used ~102 MB of 128 MB on Node 22; raise to 256 MB if it fails without a clear error.
