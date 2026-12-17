export default function LoveHeartLoader() {
  return (
    <div className="love-cssload-wrap" aria-hidden="true">
      <style>{`
        .love-cssload-wrap {
          position: relative;
          width: 140px;
          height: 150px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .love-cssload-main {
          position: relative;
          width: 62px;
          height: 110px;
          font-size: 62px;
        }

        .love-cssload-heart {
          position: absolute;
          top: 32px;
          left: 0;
          width: 1em;
          height: 1em;
        }

        @media (prefers-reduced-motion: no-preference) {
          .love-cssload-heart {
            animation: love-cssload-heart 2.88s cubic-bezier(0.75, 0, 0.5, 1) infinite normal;
          }
          .love-cssload-heartL {
            animation: love-cssload-heartL 2.88s cubic-bezier(0.75, 0, 0.5, 1) infinite normal;
          }
          .love-cssload-heartR {
            animation: love-cssload-heartR 2.88s cubic-bezier(0.75, 0, 0.5, 1) infinite normal;
          }
          .love-cssload-square {
            animation: love-cssload-square 2.88s cubic-bezier(0.75, 0, 0.5, 1) infinite normal;
          }
          .love-cssload-shadow {
            animation: love-cssload-shadow 2.88s cubic-bezier(0.75, 0, 0.5, 1) infinite normal;
          }
        }

        .love-cssload-heartL {
          width: 1em;
          height: 1em;
          border: 1px solid rgb(252, 0, 101);
          background-color: rgb(252, 0, 101);
          position: absolute;
          display: block;
          border-radius: 100%;
          transform: translate(-28px, -27px);
        }

        .love-cssload-heartR {
          width: 1em;
          height: 1em;
          border: 1px solid rgb(252, 0, 101);
          background-color: rgb(252, 0, 101);
          position: absolute;
          display: block;
          border-radius: 100%;
          transform: translate(28px, -27px);
        }

        .love-cssload-square {
          width: 1em;
          height: 1em;
          border: 1px solid rgb(252, 0, 101);
          background-color: rgb(252, 0, 101);
          position: relative;
          display: block;
          transform: scale(1) rotate(-45deg);
        }

        .love-cssload-shadow {
          position: absolute;
          top: 112px;
          left: 0;
          display: block;
          width: 1em;
          height: 0.24em;
          background-color: rgba(215, 215, 215, 0.55);
          border: 1px solid rgba(215, 215, 215, 0.55);
          border-radius: 50%;
        }

        @keyframes love-cssload-square {
          50% {
            border-radius: 100%;
            transform: scale(0.5) rotate(-45deg);
          }
          100% {
            transform: scale(1) rotate(-45deg);
          }
        }

        @keyframes love-cssload-heart {
          50% {
            transform: rotate(360deg);
          }
          100% {
            transform: rotate(720deg);
          }
        }

        @keyframes love-cssload-heartL {
          60% {
            transform: scale(0.4);
          }
        }

        @keyframes love-cssload-heartR {
          40% {
            transform: scale(0.4);
          }
        }

        @keyframes love-cssload-shadow {
          50% {
            transform: scale(0.5);
            border-color: rgba(228, 228, 228, 0.55);
          }
        }
      `}</style>

      <div className="love-cssload-main">
        <div className="love-cssload-heart">
          <span className="love-cssload-heartL" />
          <span className="love-cssload-heartR" />
          <span className="love-cssload-square" />
        </div>
        <div className="love-cssload-shadow" />
      </div>
    </div>
  );
}
