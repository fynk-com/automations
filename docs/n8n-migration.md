# Migrating from `n8n-nodes-fynk` to `@fynk/n8n-nodes-fynk`

The fynk node for n8n is now published as **`@fynk/n8n-nodes-fynk`**. The old package, `n8n-nodes-fynk`, is deprecated and gets no new versions.

The node does the same things, but it has a new node type (`@fynk/n8n-nodes-fynk.fynk` instead of `n8n-nodes-fynk.fynk`), so workflows that use it need to be pointed at the new node once.

**Your saved fynk credentials keep working.** The credential type (`fynkApi`) hasn't changed, so you don't need to enter your API token again.

> [!IMPORTANT]
> The two packages can't be installed at the same time: n8n refuses to install a package whose credential type already exists. Uninstall the old package before installing the new one.

## 1. Find the workflows that use the fynk node

Open each workflow that uses the fynk node and note where it is used. If you have many workflows, export them first (each workflow's **⋯ → Download**); that also gives you a backup.

Between uninstalling the old package and updating a workflow, the fynk nodes in it can't run. If a workflow runs on a schedule or a webhook, deactivate it for the migration or do it at a quiet time.

## 2. Uninstall `n8n-nodes-fynk`

In n8n, go to **Settings → Community nodes**, open the menu next to `n8n-nodes-fynk` and choose **Uninstall package**.

Your fynk credentials stay in place.

## 3. Install `@fynk/n8n-nodes-fynk`

In **Settings → Community nodes**, choose **Install**, enter `@fynk/n8n-nodes-fynk` and confirm.

On n8n Cloud, the package can be installed once n8n has verified it.

## 4. Point your workflows at the new node

Do one of the following for each workflow.

### Option A: replace the node in the editor

1. Add the new **fynk** node next to the old one.
2. Copy the settings over: template, dynamic field values, parties and signatories. Select your existing fynk credential.
3. Connect it in place of the old node, then delete the old node.

### Option B: change the node type in the workflow JSON

1. Download the workflow (**⋯ → Download**).
2. In the JSON file, replace every
   ```
   "type": "n8n-nodes-fynk.fynk"
   ```
   with
   ```
   "type": "@fynk/n8n-nodes-fynk.fynk"
   ```
3. Import the file again (**⋯ → Import from File**), or paste its contents onto the canvas, and remove the old copy of the workflow.

All settings carry over, because only the type changes.

## 5. Test and reactivate

Run each workflow once, check the result in fynk, and reactivate the workflows you deactivated in step 1.

## Help

- Node documentation: [packages/n8n](https://github.com/fynk-com/automations/tree/main/packages/n8n)
- Report a problem: [GitHub issues](https://github.com/fynk-com/automations/issues)
