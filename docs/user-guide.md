# User guide

[← WhatsDemo](../README.md) · [Install & run](getting-started.md) · [Build with an LLM](ai-guide.md)

## Start a journey

Select **＋ New journey** in the workspace toolbar to start with an empty contact, catalog and conversation. The editor focuses the contact name. Name the journey using **Journey title**, which is separate from the contact name shown in the phone.

Open **My journeys** to switch between titles saved in this browser. The list shows the most recently edited journeys first and marks the current one. Each item has controls to copy its preview link, rename it, or delete it from this browser. Deleting the current journey opens the most recently edited remaining journey or a blank editor. Changes save automatically, including incomplete journeys and pending JSON drafts, without an account. If saving fails, the edits remain available in the open tab.

Open a shared link to try a specific journey. Editing it saves a separate local copy. **Restore from link** resets that copy to the original shared snapshot.

In an empty editor, **Try a demo** offers five short fictional journeys. Each card opens the phone preview in the listed language. Play manually or automatically, or choose **Edit a copy** to customize the journey. Your copy appears in **My journeys** after your first edit. The examples open with a customer message or a simulated template, as in CatLove. On the WhatsApp Business Platform, businesses need an approved template to start a conversation or send a message outside the 24-hour service window. [WhatsApp Business Messaging Policy](https://whatsappbusiness.com/policy/)

## Build the conversation

The workspace opens with **Code**, **Editor** and **Preview**. Drag a divider to resize adjacent panels. With a divider focused, use Left and Right in the desktop layout or Up and Down when panels are stacked. Use the panel buttons to collapse or reopen a panel while retaining its content.

**Code** shows the entire journey as JSON. Paste or edit a draft there, use **Validate** to check it, and select **Apply** to update the editor and phone. **Copy JSON** copies the text on screen. If the visual editor changes while a code draft is pending, reload the current project before applying. The diagnostics distinguish Flow JSON rules, simulator support and missing automatic answers. Missing automatic answers leave manual playback available.

1. Set the **contact name** and choose whether to display the **verified account badge**. Open the pencil on the avatar to choose a **Business icon** and preset colors or the visual color picker for the background and icon. **Automatic contrast** chooses the icon color based on the background. Select **Apply** to update the contact avatar.
2. Add a **Customer**, **Business** or **Flow** step from the fixed bar at the bottom of the editor. New steps go at the end and receive focus.
3. Expand a step to edit it. Select a step or focus one of its fields to see the message update in the phone.
4. Open **Behavior** to set the delay and, for business replies, the typing indicator.
5. Reorder steps with the drag handle or keyboard. Use the step action menu to duplicate, move or remove a step.

The header status describes saving for the **entire project**, including contact details and the conversation. Hover or focus it for details. Clearing the site’s browser storage removes the local library.

## Messages, buttons and lists

For a customer voice note, choose **Voice message (mock)** under **Format**. Set **Recording duration** from 1 to 120 seconds for automatic playback. While recording, the composer shows the elapsed time. In manual playback, hold the microphone and release it to send, or slide left to cancel. The sent voice bubble shows a simulated waveform and the recorded duration. The entire interaction is silent.

For text-based Business messages, choose one of these formats.

| Format       | Use it for                                                               | Limits                                                                                                     |
| ------------ | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Plain text   | Greetings, explanations and confirmations.                               | Use the editor's text fields.                                                                              |
| Buttons      | Quick replies, website links, phone calls, copy codes or WhatsApp calls. | Choose Interactive message or Template message; see [button rules](messages.md#button-types-and-contexts). |
| Options list | Products or services grouped into sections.                              | Up to 10 options across the sections.                                                                      |

Use **Allowed replies** to let customers choose a quick reply or list item, or send a message in the chat composer. New menus default to **Menu option or free text**. Previously saved menus use **Menu options only** until you change the setting. Each menu records one reply and advances the journey.

Set optional headers and footers in the message's additional settings. Under **Reply in automatic mode**, choose the first option, a specific option or **Type free text** when free text is allowed. Enter the message to be typed in **Automatic reply text**. If this field is empty, manual playback remains available and automatic playback is disabled until a response is supplied.

Action buttons show a simulation inside the phone; they do not open websites, call numbers or copy to the clipboard. Select **Continue demo** to confirm an action. Mixed templates wait for a quick reply or a permitted text response. Option drag handles let you change their order.

Message bodies support `*bold*`, `_italic_` and `~strikethrough~`, including combinations such as `*_bold italic_*`. Formatting appears in previews, playback and recordings. Unmatched markers remain literal; message text is not rendered as HTML.

## Navigate between steps and JSON

Select a step in the Editor to highlight its JSON block in Code. Click inside a step block or move the caret to it to select the corresponding Editor card. The link follows the step ID when you reorder the sequence. Each step card shows its ID. New steps have compact IDs such as `N-b3X`. Use **Show in Code** or **Show in Editor** to reveal the destination when a panel is collapsed or offscreen. Navigation keeps the caret and draft intact. In invalid JSON, only complete blocks with an unambiguous ID link back to the Editor.

## Reuse customer answers in messages

Select **Insert variable** or type `{{` in a business message, a business image caption or a Flow invitation. Select an earlier chat response, option, Flow field or location detail to insert its path. Suggestions show the configured automatic value when one is available. For example, `Hi {{chat.ask_name.text}}!` uses the text sent in step `ask_name`. For a menu, `{{chat.menu.text}}` returns the option title or the message typed by the customer. Use a fallback such as `{{choice.menu.id ?? "free text"}}` for an optional choice variable in a flexible menu. Editor previews use the configured automatic responses. A manual run uses the recipient's actual responses inside the demo.

## Add simulated attachments

Set a Customer or Business message to **Image** or **Document**. Choose a file extension directly in the step. Images offer .png and .jpg, with optional short text on the preview and a separate message caption. For a document, enter the name, a positive size and its unit. The editor adds the selected extension to the name and enforces the WhatsApp Business document limit of 100 MB (100,000 KB). [WhatsApp Business media limits](https://docs.aws.amazon.com/social-messaging/latest/userguide/supported-media-types.html)

The gallery and document picker show matching simulated files from the conversation. In manual playback, use the paperclip to choose an item and send it. Automatic playback selects the item configured on the step.

## Set up a product showcase

In a **Product showcase** message, open **Automatic cart** to choose product quantities for automatic playback. If the showcase has no linked cart, select **Add Send cart step** to create one immediately after the showcase. The quantities are saved on the linked **Send cart** step. In manual playback, the customer chooses the products and quantities on the phone.

## Add a WhatsApp Flow

A Flow step combines a business invitation, an opening button, a Flow JSON definition, automatic answers and an optional customer completion message.

- **Form structure** opens on **Visual**. Select a screen to see it in the phone. Add or reorder components, then set the final button to **Next screen** or **Complete**. Connect a new screen by selecting it as the destination of an earlier screen's button.
- **JSON** edits just the Flow definition. Valid edits update Visual and Preview immediately. Invalid edits stay in the step as a draft while the phone shows the previous valid version. Edit conditions, bindings and payloads in JSON.
- **Test Flow** opens the first screen in the phone. Navigate, go back, complete and restart with test values kept in the preview session.
- **Automatic answers** tell automatic playback what to enter and select.
- In manual mode, open the invitation and fill the form yourself. Required fields must be completed before moving on.

An invalid JSON draft or unsupported component produces validation feedback. Fix errors before playing or sharing. The [Meta Flows Playground](https://developers.facebook.com/documentation/business-messaging/whatsapp/flows/playground) is also linked from the app header for reference; WhatsDemo does not publish Flows to Meta.

## Preview and play

### Preview while editing

Select a step to see its current message, buttons, list or Flow invitation. You can open the form in this preview without starting the journey.

Use **View conversation** to inspect all configured messages in order without waiting for delays. This static overview includes configured automatic button/list responses and Flow completions using their automatic answers. It remains separate from playback history.

### Manual playback

Type in the phone's message field and press **Enter** or click **Send** to start manual playback. Your text replaces a configured opening customer text step. If the journey starts with a business step, your message appears before it and all configured steps remain. If it starts with a simulated voice step, hold the microphone to start. For an opening attachment step, use the paperclip. These actions leave the saved configuration intact.

You can also select **Start manually**. Later customer steps wait for a reply; buttons, lists and Flows wait for your interaction.

### Automatic playback

Select **Play automatically** to run the configured journey with an animated cursor and automatic form answers. The simulated-user pace control runs from 0.5× to 3×: it adjusts reading, typing and clicks, while preserving configured business delays and system transitions. Flows are read and filled field by field.

The composer is disabled during automatic playback. Use the pause button to suspend the journey; it becomes Resume and continues from the same point. After it finishes, sending a message can start a new manual conversation. Controls beside the phone let you pause, resume and reset the preview; resetting playback does not delete the configured journey.

## Share a demo

The address of the editing tab updates shortly after a valid change. Pending invalid edits leave the last shareable snapshot in the address. Reload the same tab to resume the newer local draft, including pending JSON.

Select **Copy link** to copy the current applied journey in the interface language. Recipients open it with only **Preview** expanded and can expand **Code** and **Editor** to edit. Each copied link keeps the snapshot it carried at the time of copying. Journey titles stay in the local library.

An AI tool with browser access can build the journey in the editor and copy the result. See [the AI guide](ai-guide.md).

The link holds the compressed journey, including messages, Flow definitions, automatic answers and simulated attachment labels. Anyone with the full URL can read the content. Use fictional data and a hosted address your recipients can reach. Links copied from a local HTML file target the public WhatsDemo site.

Invalid or truncated links open a recovery screen with a shortcut to the local editor. Your stored draft remains available.

## Record a phone-only video

Select **Record phone**, choose manual or automatic playback, and wait for the three-second countdown. In manual mode, stop the recording yourself. In automatic mode, recording finishes two seconds after the last message.

The standard download is H.264 MP4 for sharing as a video on WhatsApp when the browser can encode H.264. Otherwise, the download is WebM. To show the slide behind the phone’s rounded corners, choose **Transparent corners (WebM)** before recording. The presentation app must preserve WebM transparency. Recording captures only the phone, without audio, at 720 × 1440; the editor and controls stay out of the video. Keep the tab visible while recording. Rendering happens locally. See the [recording reference](recording.md) for implementation details and limitations (currently in Brazilian Portuguese).

In the recording result, select **Download GIF** for a looping 360 × 720 animation. WhatsDemo converts the finished recording locally and preserves the rounded cutout when you recorded with transparent corners. Longer clips may use fewer frames per second.

## Version and release notes

Select the version badge in the header to open the release history. Shared previews and the portable app include the notes from their own build.

## Interface languages

Choose a round flag in the header for **English**, **Spanish** or **Brazilian Portuguese**. English is the default. The preference is stored in the current browser.

Changing the interface language does not translate your message text or Flow JSON.

## Scope and limitations

- WhatsDemo is an independent simulator, not a connected WhatsApp inbox or Meta publishing tool.
- Conversation steps execute in sequence. A button or list choice does not branch to a different sequence of messages. Flow screen navigation and supported conditional components work within the form.
- The Flow renderer implements a subset of Meta's components. Do not treat a successful simulation as production API validation.
- Local drafts are browser-specific. Experience links carry readable project data and depend on a reachable app address.
- Browser support affects video recording and link compression. The app reports unsupported operations instead of requiring a backend.

For problems, [open an issue](https://github.com/guilher-me/whats-demo/issues) with a small fictional journey and steps to reproduce it.

## Simulated locations

Choose **Location** as the format of a customer or business message. Set a fictional place name and, optionally, an address. The phone shows an illustrated map and opens its details inside the demo.

In manual playback, use **Attach → Location**. **Send my current location** uses the point from the active step. You can also choose another place from the demo. Automatic playback sends the point configured for the step.

## Catalog, cart and Pix

Open **Product catalog** in the editor and add fictional products with a SKU, name, description and price in BRL cents. The app generates a simulated thumbnail. In a business message, choose **Product** or **Product showcase**. Add a customer **Send cart** step and link it to the offer. Set quantities in **Automatic cart**. By default, automatic playback picks one unit of the first product.

In the Preview, open the offer, add products and review quantities in **View cart**. Sending the cart creates a customer message with its subtotal. Closing the offer or cart keeps the selection until you send it, stop or restart the demo.

In a business **Pix Copy and Paste** step, select a fixed amount or use the subtotal from an earlier cart. The linked total follows the selection made during playback. **Copy Pix code** briefly shows **Pix key copied** and advances the conversation. The demo simulates copying and the charge stays pending.
