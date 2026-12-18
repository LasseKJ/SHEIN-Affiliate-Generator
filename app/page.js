"use client";

import { useState } from "react";

import SquishyGenerator from "../components/SquishyGenerator";
import Squishy2Generator from "../components/Squishy2Generator";
import AutumnGenerator from "../components/AutumnGenerator";
import WinterGenerator from "../components/WinterGenerator";
import PhoneCaseGenerator from "../components/PhoneCaseGenerator";
import EssentialsGenerator from "../components/EssentialsGenerator";
import JacketGenerator from "../components/JacketGenerator";
import SweaterGenerator from "../components/SweaterGenerator";
import DressGenerator from "../components/DressGenerator";
import WeddingGenerator from "../components/WeddingGenerator";
import BooBasketGenerator from "../components/BooBasketGenerator";
import StockingGenerator from "../components/StockingGenerator";
import OrderedVsWornGenerator from "../components/OrderedVsWornGenerator";
import ChristmasWishListGenerator from "../components/ChristmasWishListGenerator";

export default function Home() {
  const [contentType, setContentType] = useState("squishy");
  const [clothingCategory, setClothingCategory] = useState("");

  function changeContentType(type) {
    setContentType(type);
    if (type !== "clothing") setClothingCategory("");
  }

  return (
    <main className="page">
      <div className="container">
        <header className="header">
          <div className="brand">SHEIN<span>AFFILIATE</span></div>
          <div className="online"><span className="online-dot" />ONLINE</div>
        </header>

        <section className="content-selector-section">
          <div className="selector-label">CONTENT TYPE</div>
          <div className="content-selector">
            <button className={`content-type-button ${contentType === "stocking" ? "active" : ""}`} onClick={() => changeContentType("stocking")} type="button"><span>CHRISTMAS VIDEOS</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "christmasWishList" ? "active" : ""}`} onClick={() => changeContentType("christmasWishList")} type="button"><span>CHRISTMAS WISH LIST</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "squishy" ? "active" : ""}`} onClick={() => changeContentType("squishy")} type="button"><span>SQUISHY POST</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "squishy2" ? "active" : ""}`} onClick={() => changeContentType("squishy2")} type="button"><span>SQUISHY 2</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "clothing" ? "active" : ""}`} onClick={() => changeContentType("clothing")} type="button"><span>CLOTHING</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "orderedVsWorn" ? "active" : ""}`} onClick={() => changeContentType("orderedVsWorn")} type="button"><span>WHAT I ORDERED</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "phoneCases" ? "active" : ""}`} onClick={() => changeContentType("phoneCases")} type="button"><span>PHONE CASES</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "essentials" ? "active" : ""}`} onClick={() => changeContentType("essentials")} type="button"><span>ESSENTIALS</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "sweaters" ? "active" : ""}`} onClick={() => changeContentType("sweaters")} type="button"><span>CHRISTMAS SWEATERS</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "dresses" ? "active" : ""}`} onClick={() => changeContentType("dresses")} type="button"><span>DRESSES</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "wedding" ? "active" : ""}`} onClick={() => changeContentType("wedding")} type="button"><span>WEDDING</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "jackets" ? "active" : ""}`} onClick={() => changeContentType("jackets")} type="button"><span>JACKETS</span><span className="selector-arrow">→</span></button>
            <button className={`content-type-button ${contentType === "booBasket" ? "active" : ""}`} onClick={() => changeContentType("booBasket")} type="button"><span>BOO BASKET</span><span className="selector-arrow">→</span></button>
          </div>
        </section>

        {contentType === "squishy" && <SquishyGenerator />}
        {contentType === "squishy2" && <Squishy2Generator />}
        {contentType === "stocking" && <StockingGenerator />}
        {contentType === "christmasWishList" && <ChristmasWishListGenerator />}
        {contentType === "phoneCases" && <PhoneCaseGenerator />}
        {contentType === "essentials" && <EssentialsGenerator />}
        {contentType === "sweaters" && <SweaterGenerator />}
        {contentType === "dresses" && <DressGenerator />}
        {contentType === "wedding" && <WeddingGenerator />}
        {contentType === "jackets" && <JacketGenerator />}
        {contentType === "booBasket" && <BooBasketGenerator />}

        {contentType === "clothing" && (
          <section className="clothing-selection">
            <div className="clothing-hero">
              <div className="eyebrow">CLOTHING</div>
              <h1>Choose your<span> season.</span></h1>
            </div>
            <div className="clothing-category-section">
              <div className="clothing-category-label">SEASON</div>
              <div className="clothing-category-grid">
                <button type="button" className={`category-button ${clothingCategory === "Autumn" ? "selected" : ""}`} onClick={() => setClothingCategory("Autumn")}>AUTUMN</button>
                <button type="button" className={`category-button ${clothingCategory === "Winter" ? "selected" : ""}`} onClick={() => setClothingCategory("Winter")}>WINTER</button>
              </div>
            </div>
            {clothingCategory === "Autumn" && <AutumnGenerator />}
            {clothingCategory === "Winter" && <WinterGenerator />}
          </section>
        )}
        {contentType === "orderedVsWorn" && <OrderedVsWornGenerator />}
      </div>
    </main>
  );
}
