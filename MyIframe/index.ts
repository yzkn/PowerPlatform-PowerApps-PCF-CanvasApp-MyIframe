/*
	This file is part of the Microsoft PowerApps code samples.
	Copyright (C) Microsoft Corporation.  All rights reserved.
	This source code is intended only as a supplement to Microsoft Development Tools and/or
	on-line documentation.  See these other materials for detailed information regarding
	Microsoft code samples.

	THIS CODE AND INFORMATION ARE PROVIDED "AS IS" WITHOUT WARRANTY OF ANY KIND, EITHER
	EXPRESSED OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE IMPLIED WARRANTIES OF
	MERCHANTABILITY AND/OR FITNESS FOR A PARTICULAR PURPOSE.
 */
import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { checkUrl, parseDomains } from "./url";

const DEFAULT_HEIGHT = 600;

// Without allow-top-navigation, the embedded page cannot replace the app
const SANDBOX = "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox";

export class MyIframe implements ComponentFramework.StandardControl<IInputs, IOutputs> {
	private _root: HTMLDivElement;
	private _status: HTMLSpanElement;
	private _link: HTMLAnchorElement;
	private _frame: HTMLIFrameElement;

	// URL that is currently displayed. An empty string means that nothing is displayed
	private _url = "";

	public init(context: ComponentFramework.Context<IInputs>, notifyOutputChanged: () => void, state: ComponentFramework.Dictionary, container: HTMLDivElement): void {
		context.mode.trackContainerResize(true);

		this._root = document.createElement("div");
		this._root.className = "MyIframe_Root";

		const bar = document.createElement("div");
		bar.className = "MyIframe_Bar";
		this._status = document.createElement("span");
		this._status.className = "MyIframe_Status";
		this._status.setAttribute("role", "status");
		this._link = document.createElement("a");
		this._link.className = "MyIframe_Link";
		this._link.target = "_blank";
		this._link.rel = "noopener noreferrer";
		this._link.hidden = true;
		this._link.textContent = context.resources.getString("OpenInNewTab");
		bar.append(this._status, this._link);

		this._frame = document.createElement("iframe");
		this._frame.className = "MyIframe_Frame";
		this._frame.setAttribute("sandbox", SANDBOX);
		this._frame.setAttribute("referrerpolicy", "strict-origin");
		this._frame.hidden = true;
		this._frame.addEventListener("load", this.onFrameLoad);

		this._root.append(bar, this._frame);
		container.appendChild(this._root);
	}

	public updateView(context: ComponentFramework.Context<IInputs>): void {
		// Properties that are not configured in an existing form are undefined
		const parameters: Partial<IInputs> = context.parameters;
		this.updateSize(context);

		const result = checkUrl(parameters.urlValue?.raw, parseDomains(parameters.allowedDomains?.raw));
		const title = (parameters.frameTitle?.raw ?? "").trim() || (result.url ? new URL(result.url).hostname : "");
		this._frame.title = title;
		this._link.setAttribute("aria-label", `${context.resources.getString("OpenInNewTab")}: ${title}`);

		if (result.url === undefined) {
			this.clearFrame();
			this._status.textContent = context.resources.getString("Error_" + result.error);
			this._status.classList.toggle("MyIframe_Error", result.error !== "Empty");
			return;
		}
		// updateView is also called when the size or other values change. Reload the page only when the URL changes
		if (result.url === this._url) {
			return;
		}
		const samePage = this._url !== "" && this._url.split("#")[0] === result.url.split("#")[0] && result.url.includes("#");
		this._url = result.url;
		this._status.classList.remove("MyIframe_Error");
		// The load event does not occur when only the fragment changes
		this._status.textContent = samePage ? "" : context.resources.getString("Loading");
		this._link.href = result.url;
		this._link.hidden = false;
		this._frame.hidden = false;
		this._frame.src = result.url;
	}

	public getOutputs(): IOutputs {
		return {};
	}

	public destroy(): void {
		this._frame.removeEventListener("load", this.onFrameLoad);
	}

	private onFrameLoad = (): void => {
		if (this._url !== "") {
			this._status.textContent = "";
		}
	};

	private clearFrame(): void {
		if (this._url !== "") {
			this._url = "";
			this._frame.src = "about:blank";
		}
		this._frame.hidden = true;
		this._link.hidden = true;
		this._link.removeAttribute("href");
	}

	// Uses the specified size. If it is not specified, uses the size of the control in canvas apps, or the width of the form in model-driven apps
	private updateSize(context: ComponentFramework.Context<IInputs>): void {
		const positive = (value: unknown): number | null => {
			const size = Number(value);
			return Number.isFinite(size) && size > 0 ? size : null;
		};
		const parameters: Partial<IInputs> = context.parameters;
		// In model-driven apps, the height is not allocated, and the allocated width can be larger than the visible area
		const allocatedHeight = positive(context.mode.allocatedHeight);
		const allocatedWidth = allocatedHeight === null ? null : positive(context.mode.allocatedWidth);
		const width = positive(parameters.frameWidthValue?.raw) ?? allocatedWidth;
		const height = positive(parameters.frameHeightValue?.raw) ?? allocatedHeight ?? DEFAULT_HEIGHT;
		this._root.style.width = width === null ? "100%" : `${width}px`;
		this._root.style.height = `${height}px`;
	}
}
