function Slidezy(selecter, option = {}) {
    this.container = document.querySelector(selecter);
    if (!this.container) {
        console.error(`Slidezy: Container ${selecter} not found`);
        return;
    }
    this.opt = Object.assign({
        items: 1,
        speed: 300,
        loop: false,
        nav: true,
        control: true,
        controlText: ["<", ">"],
        prevButton: null,
        nextButton: null,
        slideBy: 1,
        autoPlay: false,
        autoPlayHoverPause: true,
        autoPlayTimeout: 2500,

    }, option)
    this.slides = Array.from(this.container.children);

    this.currenIndex = this.opt.loop ? this.opt.items : 0;
    this._init();
    this._updatePosition();
}

Slidezy.prototype._init = function () {
    this.container.classList.add('slidezy-wraper');
    this._createContent();
    this._createTrack();
    if (this.opt.control) {
        this._createControl();
    }

    if (this.opt.nav) {
        this._createNav();
    }
    document.documentElement.style.setProperty("--items", this.opt.items);

    if (this.opt.autoPlay) {
        this._startAutoPlay();
        if (this.opt.autoPlayHoverPause) {
            this.content.onmouseenter = () => this._stopAutoPlay();
            this.content.onmouseleave = () => this._startAutoPlay();
        }
    }
}

Slidezy.prototype._startAutoPlay = function () {
    if (this._autoPlayInterval) return;
    this._autoPlayInterval = setInterval(() => {
        this.moveSlide(this.opt.slideBy);
    }, this.opt.autoPlayTimeout);
}

Slidezy.prototype._stopAutoPlay = function () {
    clearInterval(this._autoPlayInterval);
    this._autoPlayInterval = null;
}

Slidezy.prototype._createContent = function () {
    this.content = document.createElement("div");
    this.content.className = "slidezy-content";
    this.container.appendChild(this.content);
}

Slidezy.prototype._createTrack = function () {
    this.track = document.createElement("div");
    this.track.className = "slidezy-track";

    if (this.opt.loop) {
        const cloneHead = this.slides.slice(-this.opt.items).map(node => node.cloneNode(true));
        const cloneTail = this.slides.slice(0, this.opt.items).map(node => node.cloneNode(true));

        this.slides = cloneHead.concat(this.slides.concat(cloneTail));

    }
    this.slides.forEach((slide) => {
        slide.classList.add("slidezy-slide");
        this.track.appendChild(slide);
    })
    this.content.appendChild(this.track);

}

Slidezy.prototype._createControl = function () {
    this.prevBtn = this.opt.prevButton ? document.querySelector(this.opt.prevButton) : document.createElement("button");
    this.nextBtn = this.opt.nextButton ? document.querySelector(this.opt.nextButton) : document.createElement("button");

    if (!this.opt.prevButton) {
        this.prevBtn.className = "slidezy-prev";
        this.prevBtn.textContent = this.opt.controlText[0];

    }
    if (!this.opt.nextButton) {
        this.nextBtn.className = "slidezy-next";
        this.nextBtn.textContent = this.opt.controlText[1];
    }

    const step = this.opt.slideBy === "page" ? this.opt.items : this.opt.slideBy;

    this.prevBtn.onclick = () => {
        this.moveSlide(-step);
    }
    this.nextBtn.onclick = () => {
        this.moveSlide(step);
    }

    this.content.append(this.prevBtn, this.nextBtn);
}

Slidezy.prototype._createNav = function () {
    this.navWraper = document.createElement("div");
    this.navWraper.className = "slidezy-nav";

    this.slideCount = this.slides.length - (this.opt.loop ? this.opt.items * 2 : 0);
    const pageCount = Math.ceil(this.slideCount / this.opt.items);
    for (let i = 0; i < pageCount; i++) {
        const dot = document.createElement("button");
        dot.className = "slidezy-dot";
        if (i === 0) dot.classList.add("active");
        dot.onclick = () => {
            this.currenIndex = this.opt.loop ? i * this.opt.items + this.opt.items : i * this.opt.items;
            console.log(this.currenIndex);

            this._updatePosition();
        }
        this.navWraper.appendChild(dot);

    }
    this.container.appendChild(this.navWraper);
}

Slidezy.prototype.moveSlide = function (step) {
    if (this._isAnimating) return;
    this._isAnimating = true;
    const maxIndex = this.slides.length - this.opt.items;
    this.currenIndex = Math.min(
        Math.max(this.currenIndex + step, 0),
        maxIndex)

    setTimeout(() => {
        if (this.opt.loop) {
            if (this.currenIndex <= 0) {
                this.currenIndex = maxIndex - this.opt.items;
                this._updatePosition(true);

            } else if (this.currenIndex >= maxIndex) {
                this.currenIndex = this.opt.items;
                this._updatePosition(true);
            }
        }
        this._isAnimating = false;

    }, this.opt.speed)
    this._updatePosition();
}

Slidezy.prototype._updatePosition = function (instant = false) {
    //transition: transform ease .3s;
    this.track.style.transition = instant ? "none" : `transform ease ${this.opt.speed}ms`
    this.offset = -(this.currenIndex * (100 / this.opt.items));
    this.track.style.transform = `translateX(${this.offset}%)`;
    if (this.opt.nav && !instant) {
        this._updateNav();
    }
}

Slidezy.prototype._updateNav = function () {
    const realIndex = this.opt.loop ? (this.currenIndex - this.opt.items + this.slideCount) % this.slideCount : this.currenIndex;
    const pageIndex = Math.floor(realIndex / this.opt.items);
    const dots = Array.from(this.navWraper.children);
    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === pageIndex);
    })
}