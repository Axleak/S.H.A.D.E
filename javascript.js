(() => {
    // Use the public anon/publishable key only; never use the service-role key.
    const SUPABASE_CONFIG = {
        url: "https://yzbqfxtnhvccxksnkrzi.supabase.co",
        anonKey: "sb_publishable_NzGWyv7D6f8ptv7Zmr1V1Q_2_XdJQse"
    };

    let mainContent = document.querySelector("main");
    if (!mainContent) {
        mainContent = document.createElement("main");
        const footer = document.querySelector(".footer");
        if (footer) {
            footer.before(mainContent);
        } else {
            document.body.append(mainContent);
        }
    }

    if (!mainContent.id) {
        mainContent.id = "main-content";
    }
    mainContent.tabIndex = -1;

    const imageViewer = document.createElement("dialog");
    const imageViewerClose = document.createElement("button");
    const imageViewerImage = document.createElement("img");
    const imageViewerCaption = document.createElement("p");
    let activeImage;

    imageViewer.className = "image-viewer";
    imageViewer.setAttribute("aria-label", "Image preview");
    imageViewerClose.className = "image-viewer__close";
    imageViewerClose.type = "button";
    imageViewerClose.setAttribute("aria-label", "Close image preview");
    imageViewerClose.textContent = "\u00d7";
    imageViewerImage.className = "image-viewer__image";
    imageViewerCaption.className = "image-viewer__caption";
    imageViewer.append(imageViewerClose, imageViewerImage, imageViewerCaption);
    document.body.append(imageViewer);

    function closeImageViewer() {
        if (imageViewer.open) {
            imageViewer.close();
        }
    }

    function openImageViewer(image) {
        activeImage = image;
        imageViewerImage.src = image.currentSrc || image.src;
        imageViewerImage.alt = image.alt;
        const caption = image.closest("figure")?.querySelector("figcaption")?.textContent.trim();
        imageViewerCaption.textContent = caption || image.alt;
        imageViewerCaption.hidden = !imageViewerCaption.textContent;
        imageViewer.setAttribute("aria-label", caption || image.alt || "Image preview");
        imageViewer.showModal();
        imageViewerClose.focus();
    }

    document.querySelectorAll("main img").forEach((image) => {
        image.setAttribute("aria-haspopup", "dialog");
        if (!image.closest("a, button")) {
            image.tabIndex = 0;
            image.setAttribute("role", "button");
            image.setAttribute("aria-label", `Open image: ${image.alt || "image preview"}`);
        }
        image.addEventListener("click", () => {
            openImageViewer(image);
        });
        image.addEventListener("keydown", (event) => {
            if (!image.closest("a, button") && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                openImageViewer(image);
            }
        });
    });

    imageViewerClose.addEventListener("click", closeImageViewer);
    imageViewer.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            closeImageViewer();
        }
    });
    imageViewer.addEventListener("click", (event) => {
        if (event.target === imageViewer) {
            closeImageViewer();
        }
    });
    imageViewer.addEventListener("close", () => {
        imageViewerImage.removeAttribute("src");
        if (activeImage?.isConnected) {
            activeImage.focus({ preventScroll: true });
        }
        activeImage = undefined;
    });

    document.querySelectorAll(".table-scroll .table").forEach((table) => {
        const headers = Array.from(table.querySelectorAll("thead tr:last-child th"));
        if (headers.length === 0) {
            return;
        }

        table.setAttribute("role", "table");
        table.querySelectorAll("thead, tbody, tfoot").forEach((group) => {
            group.setAttribute("role", "rowgroup");
        });
        table.querySelectorAll("tr").forEach((row) => {
            row.setAttribute("role", "row");
        });
        table.querySelectorAll("thead th").forEach((header) => {
            header.setAttribute("role", "columnheader");
        });
        table.querySelectorAll('tbody th[scope="row"], tfoot th[scope="row"]').forEach((header) => {
            header.setAttribute("role", "rowheader");
        });
        table.querySelectorAll("td").forEach((cell) => {
            const columnIndex = Array.from(cell.parentElement.cells)
                .slice(0, cell.cellIndex)
                .reduce((total, previousCell) => total + previousCell.colSpan, 0);
            const labels = headers
                .slice(columnIndex, columnIndex + cell.colSpan)
                .map((header) => header.textContent.trim())
                .filter(Boolean);

            cell.dataset.label = labels.join(" / ");
            cell.setAttribute("role", "cell");
            if (labels.length > 0) {
                const label = document.createElement("span");
                label.className = "table-cell-label";
                label.setAttribute("aria-hidden", "true");
                label.textContent = labels.join(" / ");
                cell.prepend(label);
            }
        });
    });

    const headings = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6"))
        .filter((heading) => !heading.closest(".navbar, .footer, [data-page-toc]"))
        .filter((heading) => heading.textContent.trim());
    const usedIds = new Set(Array.from(document.querySelectorAll("[id]"), (element) => element.id));
    const assignedHeadingIds = new Set();
    const tocDrawer = document.createElement("aside");
    const tocPanel = document.createElement("div");
    const tocHeading = document.createElement("h2");
    const tocNav = document.createElement("nav");
    const tocList = document.createElement("ul");
    const tocToggle = document.createElement("button");
    const tocChevron = document.createElement("span");

    tocDrawer.className = "page-toc";
    tocDrawer.setAttribute("data-page-toc", "");
    tocDrawer.setAttribute("aria-label", "Table of contents");
    tocPanel.className = "page-toc__panel";
    tocPanel.id = "page-toc-panel";
    tocHeading.className = "page-toc__heading";
    tocHeading.textContent = "On this page";
    tocNav.setAttribute("aria-label", "Page headings");
    tocList.className = "page-toc__list";
    tocToggle.className = "page-toc__toggle";
    tocToggle.type = "button";
    tocToggle.setAttribute("aria-expanded", "false");
    tocToggle.setAttribute("aria-controls", tocPanel.id);
    tocToggle.setAttribute("aria-label", "Open table of contents");
    tocChevron.className = "page-toc__chevron";
    tocChevron.setAttribute("aria-hidden", "true");
    tocChevron.textContent = "\u203a";

    headings.forEach((heading, index) => {
        let id = heading.id;
        if (!id || assignedHeadingIds.has(id)) {
            const baseId = heading.textContent
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "") || `section-${index + 1}`;
            id = baseId;
            let suffix = 2;
            while (usedIds.has(id) || assignedHeadingIds.has(id)) {
                id = `${baseId}-${suffix}`;
                suffix += 1;
            }
            heading.id = id;
            usedIds.add(id);
        }
        assignedHeadingIds.add(id);

        const item = document.createElement("li");
        const link = document.createElement("a");
        const level = Number(heading.tagName.slice(1));
        item.className = `page-toc__item page-toc__item--level-${level}`;
        link.href = `#${encodeURIComponent(id)}`;
        link.textContent = heading.textContent.trim();
        link.addEventListener("click", () => {
            tocDrawer.classList.remove("is-open");
            tocToggle.setAttribute("aria-expanded", "false");
            tocToggle.setAttribute("aria-label", "Open table of contents");
        });
        item.append(link);
        tocList.append(item);
    });

    if (headings.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "page-toc__empty";
        emptyMessage.textContent = "No headings on this page yet.";
        tocNav.append(emptyMessage);
    } else {
        tocNav.append(tocList);
    }

    tocPanel.append(tocHeading, tocNav);
    tocToggle.append(tocChevron);
    tocDrawer.append(tocPanel, tocToggle);
    document.body.prepend(tocDrawer);

    const skipLink = document.createElement("a");
    skipLink.className = "skip-to-main";
    skipLink.href = `#${encodeURIComponent(mainContent.id)}`;
    skipLink.textContent = "Skip to main content";
    document.body.insertBefore(skipLink, tocDrawer);

    const backToTopButton = document.createElement("button");
    backToTopButton.className = "back-to-top";
    backToTopButton.type = "button";
    backToTopButton.setAttribute("aria-label", "Back to top");
    backToTopButton.textContent = "\u2191";
    backToTopButton.hidden = true;
    document.body.append(backToTopButton);
    const pageFooter = document.querySelector(".footer");

    const pageHeader = document.querySelector("header");
    const headerForScrollThreshold = pageHeader && pageHeader.offsetHeight > 0
        ? pageHeader
        : document.querySelector(".navbar");
    let backToTopThreshold = 0;
    if (headerForScrollThreshold) {
        const headerStyle = window.getComputedStyle(headerForScrollThreshold);
        const isStickyHeader = headerStyle.position === "sticky" || headerStyle.position === "fixed";
        const stickyTop = Number.parseFloat(headerStyle.top);
        backToTopThreshold = isStickyHeader
            ? headerForScrollThreshold.offsetHeight + (Number.isFinite(stickyTop) ? stickyTop : 0)
            : headerForScrollThreshold.getBoundingClientRect().top + window.scrollY;
    }

    function getFooterAwareBottom() {
        if (!pageFooter) {
            return 22;
        }

        const footerClearance = window.innerHeight - pageFooter.getBoundingClientRect().top + 12;
        return Math.max(22, footerClearance);
    }

    function updateBackToTopVisibility() {
        backToTopButton.hidden = window.scrollY <= backToTopThreshold;
        backToTopButton.style.bottom = `${getFooterAwareBottom()}px`;
    }

    window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
    window.addEventListener("resize", updateBackToTopVisibility);
    updateBackToTopVisibility();
    backToTopButton.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
        });
    });

    const lastUpdated = new Date(document.lastModified);
    const lastUpdatedWidget = document.createElement("div");
    const lastUpdatedButton = document.createElement("button");
    const lastUpdatedTooltip = document.createElement("span");
    let lastUpdatedText = "Last update time unavailable";

    if (!Number.isNaN(lastUpdated.getTime())) {
        const dateParts = new Intl.DateTimeFormat(undefined, {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            day: "numeric",
            month: "long",
            year: "numeric"
        }).formatToParts(lastUpdated);
        const getDatePart = (type) => dateParts.find((part) => part.type === type).value;
        lastUpdatedText = `Last updated ${getDatePart("hour")}:${getDatePart("minute")}, ${getDatePart("day")} ${getDatePart("month")} ${getDatePart("year")}`;
    }

    lastUpdatedWidget.className = "last-updated";
    lastUpdatedButton.className = "last-updated__button";
    lastUpdatedButton.type = "button";
    lastUpdatedButton.textContent = "!";
    lastUpdatedButton.setAttribute("aria-label", lastUpdatedText);
    lastUpdatedButton.setAttribute("aria-describedby", "last-updated-tooltip");
    lastUpdatedTooltip.className = "last-updated__tooltip";
    lastUpdatedTooltip.id = "last-updated-tooltip";
    lastUpdatedTooltip.setAttribute("role", "tooltip");
    lastUpdatedTooltip.textContent = lastUpdatedText;
    lastUpdatedWidget.append(lastUpdatedButton, lastUpdatedTooltip);
    const footer = document.querySelector(".footer");
    if (footer) {
        footer.before(lastUpdatedWidget);
    } else {
        document.body.append(lastUpdatedWidget);
    }

    function updateLastUpdatedPosition() {
        lastUpdatedWidget.style.bottom = `${getFooterAwareBottom()}px`;
    }

    window.addEventListener("scroll", updateLastUpdatedPosition, { passive: true });
    window.addEventListener("resize", updateLastUpdatedPosition);
    updateLastUpdatedPosition();

    let slideSections = Array.from(mainContent.children).filter((child) => child.tagName === "SECTION");
    if (slideSections.length === 0 && mainContent.children.length > 0) {
        const slide = document.createElement("section");
        while (mainContent.firstChild) {
            slide.append(mainContent.firstChild);
        }
        mainContent.append(slide);
        slideSections = [slide];
    }

    if (slideSections.length > 0) {
        const navbar = document.querySelector(".navbar");

        mainContent.classList.add("slide-deck");
        document.body.classList.add("has-slide-deck");
        document.documentElement.classList.add("has-slide-deck");
        slideSections.forEach((section) => section.classList.add("content-slide"));

        function updateSlideHeight() {
            const navbarHeight = navbar ? navbar.getBoundingClientRect().height : 0;
            document.documentElement.style.setProperty("--navbar-height", `${navbarHeight}px`);
        }

        updateSlideHeight();
        window.addEventListener("resize", updateSlideHeight);
    }

    tocToggle.addEventListener("click", () => {
        const isOpen = tocDrawer.classList.toggle("is-open");
        tocToggle.setAttribute("aria-expanded", String(isOpen));
        tocToggle.setAttribute("aria-label", `${isOpen ? "Close" : "Open"} table of contents`);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && tocDrawer.classList.contains("is-open")) {
            tocDrawer.classList.remove("is-open");
            tocToggle.setAttribute("aria-expanded", "false");
            tocToggle.setAttribute("aria-label", "Open table of contents");
            tocToggle.focus();
        }
    });

    initializeComments();

    function initializeComments() {
        const drawer = document.createElement("aside");
        const panel = document.createElement("div");
        const toggle = document.createElement("button");
        const chevron = document.createElement("span");
        const panelHeader = document.createElement("div");
        const titleRow = document.createElement("div");
        const title = document.createElement("h2");
        const createButton = document.createElement("button");
        const searchInput = document.createElement("input");
        const fallbackNotice = document.createElement("p");
        const status = document.createElement("p");
        const composer = document.createElement("form");
        const composerHeading = document.createElement("h3");
        const roleLabel = document.createElement("label");
        const roleSelect = document.createElement("select");
        const customRoleLabel = document.createElement("label");
        const customRoleInput = document.createElement("input");
        const subjectLabel = document.createElement("label");
        const subjectInput = document.createElement("input");
        const bodyLabel = document.createElement("label");
        const bodyInput = document.createElement("textarea");
        const composerActions = document.createElement("div");
        const submitCommentButton = document.createElement("button");
        const cancelCommentButton = document.createElement("button");
        const commentList = document.createElement("div");
        const selectionCommentButton = document.createElement("button");
        const normalizedPath = window.location.pathname.replace(/^\/+|\/+$/g, "");
        const pageSlug = (window.location.pathname.endsWith("/") || !normalizedPath
            ? `${normalizedPath ? `${normalizedPath}/` : ""}index.html`
            : normalizedPath).toLowerCase().replace(/(^|\/)index\.html$/, "$1html/index.html");
        let client;
        let comments = [];
        let pendingSelectionText = "";
        let backendInitializationComplete = false;
        let preserveSelectionForButtonPress = false;
        let selectionUpdateScheduled = false;
        const hiddenCommentIds = new Set();

        drawer.className = "comments-drawer";
        drawer.setAttribute("aria-label", "Page comments");
        panel.className = "comments-drawer__panel";
        panel.id = "page-comments-panel";
        panel.inert = true;
        toggle.className = "comments-drawer__toggle";
        toggle.type = "button";
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-controls", panel.id);
        toggle.setAttribute("aria-label", "Open comments");
        chevron.className = "comments-drawer__chevron";
        chevron.setAttribute("aria-hidden", "true");
        chevron.textContent = "\u2039";

        panelHeader.className = "comments-drawer__header";
        titleRow.className = "comments-drawer__title-row";
        title.className = "comments-drawer__title";
        title.textContent = "Comments";
        createButton.className = "comments-drawer__create";
        createButton.type = "button";
        createButton.textContent = "Create comment";
        searchInput.className = "comments-drawer__search";
        searchInput.type = "search";
        searchInput.placeholder = "Search comments";
        searchInput.setAttribute("aria-label", "Search comments");
        searchInput.setAttribute("title", "Press / to focus search");
        titleRow.append(title, createButton);
        panelHeader.append(titleRow, searchInput);
        fallbackNotice.className = "comments-drawer__notice";
        fallbackNotice.textContent = "If the comments box doesn't work, you can always comment directly on the Word file I submitted along with this.\n\nSigned,\nTeam leader, Van Anh";
        panelHeader.append(fallbackNotice);

        status.className = "comments-drawer__status";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        status.tabIndex = -1;

        composer.className = "comments-drawer__composer";
        composer.hidden = true;
        composerHeading.className = "comments-drawer__composer-heading";
        composerHeading.textContent = "Create a comment";
        roleLabel.className = "comments-drawer__label";
        roleLabel.textContent = "Role";
        roleSelect.className = "comments-drawer__input";
        roleSelect.required = true;
        [
            ["", "Choose a role"],
            ["Student", "Student"],
            ["Teacher", "Teacher"],
            ["Other", "Other"]
        ].forEach(([value, label]) => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = label;
            roleSelect.append(option);
        });
        roleLabel.append(roleSelect);
        customRoleLabel.className = "comments-drawer__label";
        customRoleLabel.textContent = "Your role label";
        customRoleLabel.hidden = true;
        customRoleInput.className = "comments-drawer__input";
        customRoleInput.maxLength = 40;
        customRoleInput.placeholder = "Enter a role label";
        customRoleLabel.append(customRoleInput);
        subjectLabel.className = "comments-drawer__label";
        subjectLabel.textContent = "Subject";
        subjectInput.className = "comments-drawer__input";
        subjectInput.maxLength = 160;
        subjectInput.required = true;
        subjectLabel.append(subjectInput);
        bodyLabel.className = "comments-drawer__label";
        bodyLabel.textContent = "Comment";
        bodyInput.className = "comments-drawer__input comments-drawer__body-input";
        bodyInput.maxLength = 5000;
        bodyInput.required = true;
        bodyLabel.append(bodyInput);
        composerActions.className = "comments-drawer__actions";
        submitCommentButton.className = "comments-drawer__button";
        submitCommentButton.type = "submit";
        submitCommentButton.textContent = "Post comment";
        cancelCommentButton.className = "comments-drawer__button comments-drawer__button--secondary";
        cancelCommentButton.type = "button";
        cancelCommentButton.textContent = "Cancel";
        composerActions.append(submitCommentButton, cancelCommentButton);
        composer.append(composerHeading, roleLabel, customRoleLabel, subjectLabel, bodyLabel, composerActions);
        commentList.className = "comments-drawer__list";
        commentList.setAttribute("aria-label", "Comments on this page");
        selectionCommentButton.className = "selection-comment-button";
        selectionCommentButton.type = "button";
        selectionCommentButton.textContent = "Comment";
        selectionCommentButton.setAttribute("aria-label", "Comment on selected text");
        selectionCommentButton.hidden = true;

        panel.append(panelHeader, status, composer, commentList);
        toggle.append(chevron);
        drawer.append(panel, toggle);
        document.body.append(drawer, selectionCommentButton);

        function setStatus(message, isError) {
            status.textContent = message;
            status.classList.toggle("is-error", Boolean(isError));
        }

        function setOpen(isOpen) {
            drawer.classList.toggle("is-open", isOpen);
            panel.inert = !isOpen;
            toggle.setAttribute("aria-expanded", String(isOpen));
            toggle.setAttribute("aria-label", `${isOpen ? "Close" : "Open"} comments`);
            if (isOpen) {
                selectionCommentButton.hidden = true;
            }
        }

        function updateCustomRoleVisibility() {
            const isOther = roleSelect.value === "Other";
            customRoleLabel.hidden = !isOther;
            customRoleInput.required = isOther;
            if (!isOther) {
                customRoleInput.value = "";
            }
        }

        roleSelect.addEventListener("change", updateCustomRoleVisibility);

        function resetComposer() {
            composer.reset();
            updateCustomRoleVisibility();
            composer.hidden = true;
            composerHeading.textContent = "Create a comment";
            submitCommentButton.textContent = "Post comment";
            createButton.textContent = "Create comment";
        }

        function openCommentComposer(selectedText) {
            composer.reset();
            updateCustomRoleVisibility();
            composerHeading.textContent = selectedText
                ? "Comment on selected text"
                : "Create a comment";

            if (selectedText) {
                const normalizedSubject = selectedText.replace(/\s+/g, " ").trim();
                subjectInput.value = normalizedSubject.length > 160
                    ? `${normalizedSubject.slice(0, 157)}...`
                    : normalizedSubject;
                bodyInput.value = `Selected text:\n"${selectedText}"\n\n`;
            }

            pendingSelectionText = "";
            composer.hidden = false;
            createButton.textContent = "Close form";
            panel.scrollTop = 0;
            if (selectedText) {
                bodyInput.focus();
                bodyInput.setSelectionRange(bodyInput.value.length, bodyInput.value.length);
            } else {
                subjectInput.focus();
            }

            const selection = window.getSelection();
            if (selection) {
                selection.removeAllRanges();
            }
        }

        function getMainSelection() {
            const selection = window.getSelection();
            if (!selection || selection.isCollapsed) {
                return null;
            }

            const text = selection.toString().trim();
            if (!text) {
                return null;
            }

            const range = selection.getRangeAt(0);
            const container = range.commonAncestorContainer;
            const selectionRoot = container.nodeType === Node.ELEMENT_NODE
                ? container
                : container.parentElement;
            if (!selectionRoot || !mainContent.contains(selectionRoot)) {
                return null;
            }

            const bounds = range.getBoundingClientRect();
            if (bounds.width === 0 && bounds.height === 0) {
                return null;
            }
            return { text, bounds };
        }

        function scheduleSelectionButtonUpdate() {
            if (selectionUpdateScheduled || preserveSelectionForButtonPress) {
                return;
            }
            selectionUpdateScheduled = true;
            window.requestAnimationFrame(() => {
                selectionUpdateScheduled = false;
                if (drawer.classList.contains("is-open")) {
                    selectionCommentButton.hidden = true;
                    return;
                }

                const selected = getMainSelection();
                if (!selected) {
                    selectionCommentButton.hidden = true;
                    pendingSelectionText = "";
                    return;
                }

                pendingSelectionText = selected.text;
                selectionCommentButton.hidden = false;
                const buttonWidth = selectionCommentButton.offsetWidth;
                const buttonHeight = selectionCommentButton.offsetHeight;
                const margin = 8;
                const left = Math.min(
                    Math.max(margin, selected.bounds.left + selected.bounds.width / 2 - buttonWidth / 2),
                    window.innerWidth - buttonWidth - margin
                );
                let top = selected.bounds.top - buttonHeight - margin;
                if (top < margin) {
                    top = selected.bounds.bottom + margin;
                }
                top = Math.min(
                    Math.max(margin, top),
                    window.innerHeight - buttonHeight - margin
                );
                selectionCommentButton.style.left = `${left}px`;
                selectionCommentButton.style.top = `${top}px`;
            });
        }

        function startCommentOnSelection(selectedText) {
            const quotedText = `Selected text:\n"${selectedText}"\n\n`;
            setOpen(true);
            if (quotedText.length > bodyInput.maxLength) {
                pendingSelectionText = "";
                setStatus("Select a shorter passage so it fits in a comment.", true);
                return;
            }
            pendingSelectionText = selectedText;
            if (!client) {
                if (backendInitializationComplete) {
                    status.focus();
                } else {
                    setStatus("Connecting to the comments service\u2026", false);
                }
                return;
            }
            openCommentComposer(selectedText);
        }

        selectionCommentButton.addEventListener("pointerdown", () => {
            preserveSelectionForButtonPress = true;
        });
        selectionCommentButton.addEventListener("click", () => {
            const selectedText = pendingSelectionText;
            preserveSelectionForButtonPress = false;
            selectionCommentButton.hidden = true;
            if (selectedText) {
                startCommentOnSelection(selectedText);
            }
        });
        document.addEventListener("selectionchange", scheduleSelectionButtonUpdate);
        document.addEventListener("scroll", scheduleSelectionButtonUpdate, true);
        window.addEventListener("resize", scheduleSelectionButtonUpdate);
        document.addEventListener("pointerup", (event) => {
            if (event.target !== selectionCommentButton) {
                preserveSelectionForButtonPress = false;
            }
        });

        function renderComments() {
            commentList.replaceChildren();
            const query = searchInput.value.trim().toLocaleLowerCase();
            const visibleComments = comments
                .slice()
                .sort((left, right) => Date.parse(right.created_at) - Date.parse(left.created_at))
                .filter((comment) => `${comment.role} ${comment.subject} ${comment.body}`.toLocaleLowerCase().includes(query));

            if (visibleComments.length === 0) {
                const emptyMessage = document.createElement("p");
                emptyMessage.className = "comments-drawer__empty";
                emptyMessage.textContent = comments.length === 0
                    ? "No comments on this page yet."
                    : "No comments match your search.";
                commentList.append(emptyMessage);
                return;
            }

            visibleComments.forEach((comment) => {
                const card = document.createElement("article");
                const subject = document.createElement("h3");
                const role = document.createElement("span");
                const body = document.createElement("p");
                const actions = document.createElement("div");
                const isHidden = hiddenCommentIds.has(comment.id);

                card.className = "comments-drawer__comment";
                subject.className = "comments-drawer__comment-subject";
                subject.textContent = comment.subject;
                role.className = "comments-drawer__role";
                role.textContent = comment.role;
                body.className = "comments-drawer__comment-body";
                body.textContent = comment.body;
                body.hidden = isHidden;
                actions.className = "comments-drawer__comment-actions";

                const hideButton = document.createElement("button");
                hideButton.className = "comments-drawer__text-button";
                hideButton.type = "button";
                hideButton.textContent = isHidden ? "Show comment" : "Hide comment";
                hideButton.setAttribute("aria-expanded", String(!isHidden));
                hideButton.addEventListener("click", () => {
                    if (hiddenCommentIds.has(comment.id)) {
                        hiddenCommentIds.delete(comment.id);
                    } else {
                        hiddenCommentIds.add(comment.id);
                    }
                    renderComments();
                });

                const deleteButton = document.createElement("button");
                deleteButton.className = "comments-drawer__text-button comments-drawer__text-button--danger";
                deleteButton.type = "button";
                deleteButton.textContent = "Delete";
                deleteButton.setAttribute("aria-label", `Delete comment: ${comment.subject}`);
                deleteButton.addEventListener("click", () => {
                    if (!window.confirm("Delete this comment for everyone? This cannot be undone.")) {
                        return;
                    }

                    deleteButton.disabled = true;
                    deleteButton.textContent = "Deleting\u2026";
                    setStatus("Deleting comment\u2026", false);
                    client.from("page_comments")
                        .delete()
                        .eq("id", comment.id)
                        .eq("page_slug", pageSlug)
                        .select("id")
                        .then(({ data, error }) => {
                            if (error) {
                                deleteButton.disabled = false;
                                deleteButton.textContent = "Delete";
                                setStatus(`Could not delete the comment: ${error.message}`, true);
                                return;
                            }
                            if (!Array.isArray(data) || !data.some((deletedComment) => deletedComment.id === comment.id)) {
                                deleteButton.disabled = false;
                                deleteButton.textContent = "Delete";
                                setStatus("The comment was not deleted. Check the comments table delete policy and try again.", true);
                                return;
                            }
                            comments = comments.filter((item) => item.id !== comment.id);
                            hiddenCommentIds.delete(comment.id);
                            renderComments();
                            setStatus("Comment deleted for everyone.", false);
                        }).catch((error) => {
                            deleteButton.disabled = false;
                            deleteButton.textContent = "Delete";
                            setStatus(`Could not delete the comment: ${error.message}`, true);
                        });
                });
                actions.append(hideButton, deleteButton);

                card.append(subject, role, actions, body);
                commentList.append(card);
            });
        }

        toggle.addEventListener("click", () => {
            setOpen(!drawer.classList.contains("is-open"));
        });

        createButton.addEventListener("click", () => {
            if (!client) {
                status.focus();
                return;
            }
            if (composer.hidden) {
                openCommentComposer();
            } else {
                resetComposer();
            }
        });

        searchInput.addEventListener("input", renderComments);
        composer.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!client) {
                status.focus();
                return;
            }
            const role = roleSelect.value === "Other"
                ? customRoleInput.value.trim()
                : roleSelect.value;
            const comment = {
                role,
                subject: subjectInput.value.trim(),
                body: bodyInput.value.trim()
            };
            if (!comment.role || comment.role.length > 40) {
                setStatus("Choose a role and enter a label of at most 40 characters.", true);
                return;
            }
            if (!comment.subject || !comment.body) {
                setStatus("Enter both a subject and comment before posting.", true);
                return;
            }
            submitCommentButton.disabled = true;
            client.from("page_comments")
                .insert({ ...comment, page_slug: pageSlug })
                .select()
                .single()
                .then(({ data, error }) => {
                    submitCommentButton.disabled = false;
                    if (error) {
                        setStatus(`Could not post the comment: ${error.message}`, true);
                        return;
                    }
                    if (!data) {
                        setStatus("The comment was not returned by the comments service.", true);
                        return;
                    }
                    comments = [data, ...comments];
                    renderComments();
                    setStatus("Comment posted.", false);
                    resetComposer();
                }).catch((error) => {
                    submitCommentButton.disabled = false;
                    setStatus(`Could not post the comment: ${error.message}`, true);
                });
        });
        cancelCommentButton.addEventListener("click", resetComposer);

        async function loadComments(showStatus) {
            const { data, error } = await client.from("page_comments")
                .select("id, subject, body, role, page_slug, created_at")
                .eq("page_slug", pageSlug)
                .order("created_at", { ascending: false });
            if (error) {
                setStatus(`Could not load comments: ${error.message}`, true);
                return;
            }
            comments = data || [];
            renderComments();
            if (showStatus !== false) {
                setStatus(`${comments.length} ${comments.length === 1 ? "comment" : "comments"} on this page.`, false);
            }
        }

        async function initializeSupabase() {
            try {
                if (!SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey) {
                    throw new Error("Add your Supabase project URL and public anon key near the top of javascript.js.");
                }
                const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
                client = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
                await loadComments();
                client.channel(`comments:${pageSlug}`)
                    .on("postgres_changes", {
                        event: "*",
                        schema: "public",
                        table: "page_comments",
                        filter: `page_slug=eq.${pageSlug}`
                    }, () => loadComments(false))
                    .subscribe((subscriptionStatus) => {
                        if (subscriptionStatus === "CHANNEL_ERROR" || subscriptionStatus === "TIMED_OUT") {
                            setStatus("Comments load, but live updates are unavailable. Refresh to see new activity.", true);
                        }
                    });
            } catch (error) {
                setStatus(error.message, true);
            } finally {
                backendInitializationComplete = true;
            }
        }

        document.addEventListener("keydown", (event) => {
            const isTyping = event.target instanceof HTMLElement
                && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName));
            if (event.key === "/" && !isTyping) {
                event.preventDefault();
                setOpen(true);
                searchInput.focus();
            }
            if (event.key === "Escape" && drawer.classList.contains("is-open")) {
                setOpen(false);
                toggle.focus();
            }
        });

        initializeSupabase();
    }

    const carousel = document.querySelector("[data-nav-carousel]");
    if (!carousel) {
        return;
    }

    const track = carousel.querySelector(".nav-links");
    const viewport = carousel.querySelector(".nav-viewport");
    const items = Array.from(track.querySelectorAll("li"));
    const previousButton = carousel.querySelector(".nav-arrow--previous");
    const nextButton = carousel.querySelector(".nav-arrow--next");
    const hasNavigationStyles = window.getComputedStyle(viewport).overflowX === "hidden";
    let itemsPerPage = hasNavigationStyles
        ? (window.matchMedia("(max-width: 700px)").matches ? 2 : 4)
        : items.length;
    let pageCount = Math.ceil(items.length / itemsPerPage);
    const currentPage = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    const activeItemIndex = items.findIndex((item) => {
        const linkPage = new URL(item.querySelector("a").href, window.location.href).pathname.split("/").pop().toLowerCase();
        return linkPage === currentPage;
    });
    const activePageIndex = activeItemIndex < 0 ? 0 : Math.floor(activeItemIndex / itemsPerPage);
    let pageIndex = activePageIndex;
    let wheelGestureTimeout;

    carousel.closest("nav").setAttribute("aria-label", "Main navigation");

    if (!hasNavigationStyles) {
        const navigation = carousel.closest("nav");
        const skipLink = document.querySelector(".skip-to-main");
        if (skipLink) {
            skipLink.after(navigation);
        }

        navigation.style.boxSizing = "border-box";
        navigation.style.padding = "12px";
        navigation.style.borderBottom = "2px solid #315B3F";
        navigation.style.backgroundColor = "#EAF3E2";

        viewport.style.overflow = "visible";
        viewport.style.padding = "0";
        viewport.style.clipPath = "none";
        track.style.display = "grid";
        track.style.gridTemplateColumns = window.matchMedia("(max-width: 480px)").matches
            ? "1fr"
            : "repeat(2, minmax(0, 1fr))";
        track.style.gap = "8px";
        track.style.listStyle = "none";
        track.style.padding = "0";
        track.style.margin = "12px 0 0";

        items.forEach((item) => {
            item.style.minWidth = "0";
            const link = item.querySelector("a");
            link.style.boxSizing = "border-box";
            link.style.display = "block";
            link.style.minHeight = "44px";
            link.style.padding = "10px 12px";
            link.style.border = "1px solid #315B3F";
            link.style.borderRadius = "4px";
            link.style.backgroundColor = "#F7FAF4";
            link.style.color = "#1E3A2D";
            link.style.fontFamily = "Arial, sans-serif";
            link.style.lineHeight = "1.4";
            link.style.overflowWrap = "anywhere";
        });

        document.querySelectorAll("main img").forEach((image) => {
            const isJourneyMap = image.classList.contains("journey-map__image");
            image.style.maxWidth = isJourneyMap ? "none" : "100%";
            image.style.maxHeight = isJourneyMap ? "70vh" : "400px";
            image.style.height = "auto";
        });
    }

    track.style.setProperty("--link-count", items.length);

    function renderPage() {
        track.style.setProperty("--page-count", pageCount);
        track.style.width = `${pageCount * 100}%`;
        track.style.transform = `translateX(-${(pageIndex * 100) / pageCount}%)`;

        const hasPrevious = pageIndex > 0;
        const hasNext = pageIndex < pageCount - 1;
        carousel.classList.toggle("has-previous", hasPrevious);
        carousel.classList.toggle("at-end", !hasNext);
        previousButton.hidden = !hasPrevious;
        nextButton.hidden = !hasNext;
        previousButton.disabled = !hasPrevious;
        nextButton.disabled = !hasNext;

        items.forEach((item, index) => {
            const isVisible = Math.floor(index / itemsPerPage) === pageIndex;
            const link = item.querySelector("a");
            item.setAttribute("aria-hidden", String(!isVisible));
            link.tabIndex = isVisible ? 0 : -1;
            if (index === activeItemIndex) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function movePage(direction) {
        const nextPageIndex = Math.max(0, Math.min(pageCount - 1, pageIndex + direction));
        if (nextPageIndex === pageIndex) {
            return false;
        }

        pageIndex = nextPageIndex;
        renderPage();
        return true;
    }

    previousButton.addEventListener("click", () => {
        movePage(-1);
    });

    nextButton.addEventListener("click", () => {
        movePage(1);
    });

    viewport.addEventListener("wheel", (event) => {
        if (event.ctrlKey) {
            return;
        }

        const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
            ? event.deltaX
            : event.deltaY;
        const direction = -Math.sign(delta);
        const canMove = direction > 0
            ? pageIndex < pageCount - 1
            : direction < 0 && pageIndex > 0;

        if (!canMove) {
            return;
        }

        event.preventDefault();
        if (wheelGestureTimeout !== undefined) {
            window.clearTimeout(wheelGestureTimeout);
            wheelGestureTimeout = window.setTimeout(() => {
                wheelGestureTimeout = undefined;
            }, 700);
            return;
        }

        movePage(direction);
        wheelGestureTimeout = window.setTimeout(() => {
            wheelGestureTimeout = undefined;
        }, 700);
    }, { passive: false });

    window.addEventListener("resize", () => {
        if (!hasNavigationStyles) {
            track.style.gridTemplateColumns = window.matchMedia("(max-width: 480px)").matches
                ? "1fr"
                : "repeat(2, minmax(0, 1fr))";
        }

        const newItemsPerPage = hasNavigationStyles
            ? (window.matchMedia("(max-width: 700px)").matches ? 2 : 4)
            : items.length;
        if (newItemsPerPage !== itemsPerPage) {
            itemsPerPage = newItemsPerPage;
            pageCount = Math.ceil(items.length / itemsPerPage);
            pageIndex = activeItemIndex < 0
                ? Math.min(pageIndex, pageCount - 1)
                : Math.floor(activeItemIndex / itemsPerPage);
            renderPage();
        }
    });

    document.querySelectorAll("details[data-lazy-viewer]").forEach((details) => {
        const loadViewer = () => {
            if (!details.open) {
                return;
            }

            details.querySelectorAll("iframe[data-src]").forEach((frame) => {
                if (!frame.hasAttribute("src")) {
                    frame.setAttribute("src", frame.dataset.src);
                }
            });
        };

        details.addEventListener("toggle", loadViewer);
        loadViewer();
    });

    renderPage();
    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
            carousel.classList.add("is-ready");
        });
    });
})();
